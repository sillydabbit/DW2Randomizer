// Draws page art from the player's own Dragon Warrior II (U) ROM: the in-game font, the menu
// window frame, the cursor, the three heroes and the title screen. Nothing here ships any of
// the game's graphics; it only knows where they are in the ROM.
//
// Offsets are into PRG data (file offset minus the 16-byte iNES header). Found by tracing the
// game's writes to video RAM; none of these blocks are compressed.
(function () {
    const FONT = 0x3043;          // 1bpp, 8 bytes per tile, ~144 tiles (font, window frame, cursor)
    const SPRITES = 0x2043;       // 2bpp, 16 bytes per tile, 256 tiles (field sprites)
    const TITLE_NT = 0x2C0CE;     // title screen name table: 960 tiles + 64 attribute bytes
    const TITLE_CHR = 0x2C4CE;    // title screen background tiles, 2bpp
    const MAP_ROWS = 0xDD95;      // 257 row pointers into the run-length world map (data at pointer + 0x4000)

    // NES 2C02 palette (common emulator values).
    const NES = [0x7C7C7C,0x0000FC,0x0000BC,0x4428BC,0x940084,0xA80020,0xA81000,0x881400,0x503000,0x007800,0x006800,0x005800,0x004058,0,0,0,
        0xBCBCBC,0x0078F8,0x0058F8,0x6844FC,0xD800CC,0xE40058,0xF83800,0xE45C10,0xAC7C00,0x00B800,0x00A800,0x00A844,0x008888,0,0,0,
        0xF8F8F8,0x3CBCFC,0x6888FC,0x9878F8,0xF878F8,0xF85898,0xF87858,0xFCA044,0xF8B800,0xB8F818,0x58D854,0x58F898,0x00E8D8,0x787878,0,0,
        0xFCFCFC,0xA4E4FC,0xB8B8F8,0xD8B8F8,0xF8B8F8,0xF8A4C0,0xF0D0B0,0xFCE0A8,0xF8D878,0xD8F878,0xB8F8B8,0xB8F8D8,0x00FCFC,0xF8D8F8,0,0];

    // In-game sprite palettes for the Prince of Midenhall, Prince of Cannock, Princess of Moonbrooke.
    const HERO_PALETTES = [[0x36, 0x30, 0x11], [0x36, 0x19, 0x16], [0x36, 0x30, 0x13]];
    const HERO_BASE = [0, 32, 64];  // first tile of each hero's eight 16x16 frames

    // Title palette. The game draws the rock in one dark color (0x08 x3); for a page background
    // the rock uses NES browns instead so its texture shows. The logo and water keep the game's colors.
    const TITLE_PALETTE = [0x0F, 0x07, 0x17, 0x27, 0x0F, 0x37, 0x2C, 0x1C, 0x0F, 0x07, 0x17, 0x27, 0x0F, 0x30, 0x11, 0x01];

    // Text encoding of the game (tile numbers in the font block).
    const CHAR_TILE = { " ": 0x5F, "'": 0x67, ",": 0x69, ".": 0x6B, "?": 0x6E, "!": 0x6F, ";": 0x70, ":": 0x74, "-": 0x6D };
    for (let i = 0; i < 10; i++) CHAR_TILE[String(i)] = i;
    for (let i = 0; i < 26; i++) { CHAR_TILE[String.fromCharCode(97 + i)] = 10 + i; CHAR_TILE[String.fromCharCode(65 + i)] = 36 + i; }

    const FRAME = { tl: 0x79, t: 0x77, tr: 0x7C, l: 0x76, r: 0x7B, bl: 0x7A, b: 0x7D, br: 0x7E, blank: 0x5F };
    const CURSOR = 0x72;

    let prg = null;

    const rgb = c => [(NES[c] >> 16) & 255, (NES[c] >> 8) & 255, NES[c] & 255];

    function canvas(w, h) {
        const c = document.createElement("canvas");
        c.width = w; c.height = h;
        return c;
    }

    // Draw one 1bpp font tile at (x, y) in `color` (rgb array); 0 bits stay transparent.
    function fontTile(img, w, tile, x, y, color) {
        for (let r = 0; r < 8; r++) {
            const bits = prg[FONT + tile * 8 + r];
            for (let c = 0; c < 8; c++) {
                if ((bits >> (7 - c)) & 1) {
                    const i = ((y + r) * w + x + c) * 4;
                    img.data[i] = color[0]; img.data[i + 1] = color[1]; img.data[i + 2] = color[2]; img.data[i + 3] = 255;
                }
            }
        }
    }

    function tile2bpp(base, tile, r, c) {
        const o = base + tile * 16 + r;
        return ((prg[o] >> (7 - c)) & 1) | (((prg[o + 8] >> (7 - c)) & 1) << 1);
    }

    function textImage(text, color) {
        const w = text.length * 8, c = canvas(w, 8), ctx = c.getContext("2d"), img = ctx.createImageData(w, 8);
        [...text].forEach((ch, i) => {
            const t = CHAR_TILE[ch];
            if (t !== undefined && t !== 0x5F) fontTile(img, w, t, i * 8, 0, color);
        });
        ctx.putImageData(img, 0, 0);
        return c.toDataURL();
    }

    function frameImage() {
        // 3x3 tiles: corners, edges, and a blank middle, used as a CSS border-image.
        const c = canvas(24, 24), ctx = c.getContext("2d");
        ctx.fillStyle = "#000"; ctx.fillRect(0, 0, 24, 24);
        const img = ctx.getImageData(0, 0, 24, 24), white = [252, 252, 252];
        const layout = [[FRAME.tl, FRAME.t, FRAME.tr], [FRAME.l, FRAME.blank, FRAME.r], [FRAME.bl, FRAME.b, FRAME.br]];
        layout.forEach((row, y) => row.forEach((t, x) => fontTile(img, 24, t, x * 8, y * 8, white)));
        ctx.putImageData(img, 0, 0);
        return c.toDataURL();
    }

    function cursorImage() {
        const c = canvas(8, 8), ctx = c.getContext("2d"), img = ctx.createImageData(8, 8);
        fontTile(img, 8, CURSOR, 0, 0, [252, 252, 252]);
        ctx.putImageData(img, 0, 0);
        return c.toDataURL();
    }

    // A strip of two 16x16 frames (the walking-toward-camera animation) for one hero.
    function heroStrip(hero) {
        const c = canvas(32, 16), ctx = c.getContext("2d"), img = ctx.createImageData(32, 16);
        const pal = [null, ...HERO_PALETTES[hero].map(rgb)];
        for (let f = 0; f < 2; f++) {
            const b = HERO_BASE[hero] + f * 4;
            const parts = [[b + 1, 0, 0], [b + 3, 8, 0], [b, 0, 8], [b + 2, 8, 8]];
            for (const [t, dx, dy] of parts)
                for (let r = 0; r < 8; r++)
                    for (let col = 0; col < 8; col++) {
                        const v = tile2bpp(SPRITES, t, r, col);
                        if (!v) continue;
                        const i = ((dy + r) * 32 + f * 16 + dx + col) * 4, p = pal[v];
                        img.data[i] = p[0]; img.data[i + 1] = p[1]; img.data[i + 2] = p[2]; img.data[i + 3] = 255;
                    }
        }
        ctx.putImageData(img, 0, 0);
        return c.toDataURL();
    }

    function titleImage() {
        const c = canvas(256, 240), ctx = c.getContext("2d"), img = ctx.createImageData(256, 240);
        for (let ty = 0; ty < 30; ty++)
            for (let tx = 0; tx < 32; tx++) {
                const t = prg[TITLE_NT + ty * 32 + tx];
                const at = prg[TITLE_NT + 960 + (ty >> 2) * 8 + (tx >> 2)];
                const p = (at >> ((((ty & 3) >> 1) << 2) | (((tx & 3) >> 1) << 1))) & 3;
                for (let r = 0; r < 8; r++)
                    for (let col = 0; col < 8; col++) {
                        const v = tile2bpp(TITLE_CHR, t, r, col);
                        const [R, G, B] = rgb(v ? TITLE_PALETTE[p * 4 + v] : TITLE_PALETTE[0]);
                        const i = ((ty * 8 + r) * 256 + tx * 8 + col) * 4;
                        img.data[i] = R; img.data[i + 1] = G; img.data[i + 2] = B; img.data[i + 3] = 255;
                    }
            }
        ctx.putImageData(img, 0, 0);
        return c.toDataURL();
    }

    // World map colors by terrain number (see the notes at the top of Randomizer.cs).
    // One pixel per map square, colored from the NES palette; none of the game's tiles are used.
    const TERRAIN = {
        0x01: 0x2A, 0x02: 0x38, 0x03: 0x1A, 0x04: 0x12, 0x05: 0x17, 0x06: 0x29, 0x07: 0x28, 0x08: 0x0B,
        0x09: 0x27, 0x0D: 0x27, 0x0A: 0x30, 0x0B: 0x30, 0x0C: 0x30, 0x13: 0x21
    };
    const terrainColor = t => t in TERRAIN ? TERRAIN[t]
        : (t === 0x00 || (t >= 0x0E && t <= 0x12)) ? 0x16   // castles and villages
        : 0x12;                                             // 0x14-0x1F: water with a coastline

    function mapImage() {
        const c = canvas(256, 256), ctx = c.getContext("2d"), img = ctx.createImageData(256, 256);
        for (let y = 0; y < 256; y++) {
            let p = (prg[MAP_ROWS + y * 2] | (prg[MAP_ROWS + y * 2 + 1] << 8)) + 0x4000, x = 0, guard = 0;
            while (x < 256 && guard++ < 256) {
                const b = prg[p++];
                const run = b >= 0x20 ? (b & 0x1F) + 1 : 1, t = b >= 0x20 ? b >> 5 : b;
                const [R, G, B] = rgb(terrainColor(t));
                for (let k = 0; k < run && x < 256; k++, x++) {
                    const i = (y * 256 + x) * 4;
                    img.data[i] = R; img.data[i + 1] = G; img.data[i + 2] = B; img.data[i + 3] = 255;
                }
            }
        }
        ctx.putImageData(img, 0, 0);
        return c.toDataURL();
    }

    // ---- Page backdrop: the title screen or world map from the ROM, the player's own image, or none.
    const BACKDROP_KEY = "dw2r.backdrop", IMAGE_KEY = "dw2r.bgimage";
    let titleUrl = null, mapUrl = null;

    function applyBackdrop() {
        const mode = localStorage.getItem(BACKDROP_KEY) || "title";
        const url = mode === "title" ? titleUrl : mode === "map" ? mapUrl
            : mode === "custom" ? localStorage.getItem(IMAGE_KEY) : null;
        const root = document.documentElement;
        if (url) {
            root.style.setProperty("--backdrop", `url(${url})`);
            root.dataset.backdrop = mode;
        } else {
            root.style.removeProperty("--backdrop");
            delete root.dataset.backdrop;
        }
    }

    // Shrink the picked image so it fits in localStorage.
    function storeImage(bytes, type) {
        return new Promise((resolve, reject) => {
            const blobUrl = URL.createObjectURL(new Blob([bytes], { type }));
            const im = new Image();
            im.onload = () => {
                const scale = Math.min(1, 1920 / Math.max(im.width, im.height));
                const c = canvas(Math.round(im.width * scale), Math.round(im.height * scale));
                c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
                URL.revokeObjectURL(blobUrl);
                try {
                    localStorage.setItem(IMAGE_KEY, c.toDataURL("image/jpeg", 0.85));
                    localStorage.setItem(BACKDROP_KEY, "custom");
                    applyBackdrop();
                    resolve();
                } catch (e) { reject(new Error("That image is too large to keep in this browser.")); }
            };
            im.onerror = () => { URL.revokeObjectURL(blobUrl); reject(new Error("That file isn't an image this browser can read.")); };
            im.src = blobUrl;
        });
    }

    function paintText(root) {
        if (!prg) return;
        (root || document).querySelectorAll("[data-romtext]").forEach(el => {
            const text = el.getAttribute("data-romtext");
            if (el.dataset.painted === text) return;
            el.style.setProperty("--romtext", `url(${textImage(text, [252, 252, 252])})`);
            el.style.setProperty("--romtext-len", text.length);
            el.dataset.painted = text;
        });
    }

    window.dw2r = window.dw2r || {};
    window.dw2r.art = {
        // Called with the ROM bytes (header included) once a vanilla ROM is loaded.
        init(bytes) {
            prg = bytes.subarray(16);
            const s = document.documentElement.style;
            s.setProperty("--rom-frame", `url(${frameImage()})`);
            s.setProperty("--rom-cursor", `url(${cursorImage()})`);
            titleUrl = titleImage();
            try { mapUrl = mapImage(); } catch { mapUrl = null; }
            applyBackdrop();
            for (let h = 0; h < 3; h++) s.setProperty(`--rom-hero${h}`, `url(${heroStrip(h)})`);
            document.documentElement.classList.add("rom-art");
            paintText();
        },
        clear() {
            prg = null;
            titleUrl = mapUrl = null;
            applyBackdrop();
            document.documentElement.classList.remove("rom-art");
            document.querySelectorAll("[data-painted]").forEach(el => delete el.dataset.painted);
        },
        paint: paintText,
        getBackdrop: () => localStorage.getItem(BACKDROP_KEY) || "title",
        setBackdrop(mode) { localStorage.setItem(BACKDROP_KEY, mode); applyBackdrop(); },
        setImage: storeImage,
        hasImage: () => localStorage.getItem(IMAGE_KEY) !== null
    };
})();

// Apply a saved custom backdrop even before (or without) a ROM.
dw2r.art.setBackdrop(dw2r.art.getBackdrop());

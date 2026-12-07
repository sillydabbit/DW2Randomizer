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
    const MAP_ROWS = 0xDD95;      // 256 row pointers into the run-length world map (data at pointer + 0x4000)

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
    const CHAR_TILE = { " ": 0x5F, "'": 0x67, ",": 0x69, ".": 0x6B, "?": 0x6E, "!": 0x6F, ";": 0x70, ":": 0x74, "-": 0x6A };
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

    // ---- The world map, drawn the way the game draws it: each map square is a 16x16 metatile
    // (four tiles plus a palette) from the overworld tile set.
    const OW_CHR = 0x0C43;        // overworld background tiles, 2bpp, starting at tile 0x90
    const OW_META = 0x83CB;       // 32 metatiles x 5 bytes: top-left, top-right, bottom-left, bottom-right, attributes
    const OW_PAL = 0xFC92;        // overworld background palette: 4 x 3 colors (color 0 is black)
    const SNOW_PAL = 0xFCFA;      // the Rhone plateau's snow palette, same layout
    // The game switches to the snow palette while you're on the overworld inside this box of squares
    // (the check is at file 0x3E2A3: x 0x54-0x8F, y 0x91-0xB9).
    const inRhone = (x, y) => x >= 0x54 && x < 0x90 && y >= 0x91 && y < 0xBA;
    const WATER = 0x04;

    function readMap() {
        const grid = [];
        for (let y = 0; y < 256; y++) {
            const row = new Uint8Array(256);
            let p = (prg[MAP_ROWS + y * 2] | (prg[MAP_ROWS + y * 2 + 1] << 8)) + 0x4000, x = 0;
            while (x < 256) {
                const b = prg[p++];
                if (b >= 0x20) { const t = b >> 5; for (let k = (b & 0x1F) + 1; k > 0 && x < 256; k--) row[x++] = t; }
                else row[x++] = b;
            }
            grid.push(row);
        }
        return grid;
    }

    // The map only stores plain water; the game picks a shoreline tile from the neighbors as it draws.
    // Shore tiles by the side the land is on: 14 N+W, 15 N, 16 N+E, 17 W, 18 E, 19 S+W, 1A S, 1B S+E;
    // corners (land only diagonally) 1C NW, 1D NE, 1E SE, 1F SW.
    function shoreline(grid, x, y) {
        const at = (dx, dy) => grid[(y + dy + 256) % 256][(x + dx + 256) % 256];
        const land = (dx, dy) => { const t = at(dx, dy); return !(t === WATER || t >= 0x13 || t === 0x09 || t === 0x0D); };
        const n = land(0, -1), s = land(0, 1), w = land(-1, 0), e = land(1, 0);
        if (n && w) return 0x14; if (n && e) return 0x16; if (s && w) return 0x19; if (s && e) return 0x1B;
        if (n) return 0x15; if (s) return 0x1A; if (w) return 0x17; if (e) return 0x18;
        if (land(-1, -1)) return 0x1C; if (land(1, -1)) return 0x1D; if (land(1, 1)) return 0x1E; if (land(-1, 1)) return 0x1F;
        return WATER;
    }

    // A window of the world (in map squares) at the game's own scale, one image pixel per NES pixel.
    function mapImage(x0, y0, w, h) {
        const metatiles = base => {
            const pal = [];
            for (let i = 0; i < 4; i++) pal.push([0x0F, prg[base + i * 3], prg[base + i * 3 + 1], prg[base + i * 3 + 2]].map(rgb));
            const meta = [];
            for (let m = 0; m < 32; m++) {
                const e = prg.subarray(OW_META + m * 5, OW_META + m * 5 + 5), px = new Uint8ClampedArray(16 * 16 * 4);
                [[0, 0], [8, 0], [0, 8], [8, 8]].forEach(([dx, dy], q) => {
                    for (let r = 0; r < 8; r++)
                        for (let c = 0; c < 8; c++) {
                            const col = pal[e[4] & 3][tile2bpp(OW_CHR, e[q] - 0x90, r, c)], i = ((dy + r) * 16 + dx + c) * 4;
                            px[i] = col[0]; px[i + 1] = col[1]; px[i + 2] = col[2]; px[i + 3] = 255;
                        }
                });
                meta.push(px);
            }
            return meta;
        };
        const normal = metatiles(OW_PAL), snow = metatiles(SNOW_PAL);
        const grid = readMap();
        const cv = canvas(w * 16, h * 16), ctx = cv.getContext("2d"), img = ctx.createImageData(w * 16, h * 16);
        for (let sy = 0; sy < h; sy++)
            for (let sx = 0; sx < w; sx++) {
                const x = (x0 + sx) % 256, y = (y0 + sy) % 256;  // the world wraps
                let t = grid[y][x];
                if (t === WATER) t = shoreline(grid, x, y);
                const px = (inRhone(x, y) ? snow : normal)[t & 0x1F];
                for (let r = 0; r < 16; r++)
                    img.data.set(px.subarray(r * 64, r * 64 + 64), ((sy * 16 + r) * w * 16 + sx * 16) * 4);
            }
        ctx.putImageData(img, 0, 0);
        return cv.toDataURL();
    }

    // ---- Page backdrop. "map" (the default) or "title"; dw2r.art.backdrop("title") in the console to compare.
    let backdropMode = "map", backdropUrls = {};

    // Pixel art only stays crisp at a whole number of screen pixels per image pixel; anything else
    // drops or doubles rows and columns. So pick a whole scale: at least BACKDROP_ZOOM page pixels
    // per NES pixel, and enough to cover the window.
    const BACKDROP_ZOOM = 2;
    function applyBackdrop() {
        const b = backdropUrls[backdropMode], root = document.documentElement;
        if (!b) { root.style.removeProperty("--backdrop"); delete root.dataset.backdrop; return; }
        const dpr = window.devicePixelRatio || 1;
        const k = Math.max(Math.ceil(BACKDROP_ZOOM * dpr), Math.ceil(Math.max(innerWidth * dpr / b.w, innerHeight * dpr / b.h)));
        root.style.setProperty("--backdrop", `url(${b.url})`);
        root.style.setProperty("--backdrop-size", `${b.w * k / dpr}px ${b.h * k / dpr}px`);
        root.dataset.backdrop = backdropMode;
    }
    window.addEventListener("resize", () => applyBackdrop());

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
            backdropUrls = { title: { url: titleImage(), w: 256, h: 240 } };
            // 120 x 68 squares (1920 x 1088 pixels; 3840 x 2176 on the page at 2x), centered on the Rhone
            // plateau (its middle is about square 114,166; Hargon's castle is at 94,164).
            try { backdropUrls.map = { url: mapImage(114 - 60, 166 - 34, 120, 68), w: 1920, h: 1088 }; } catch { /* no backdrop */ }
            applyBackdrop();
            for (let h = 0; h < 3; h++) s.setProperty(`--rom-hero${h}`, `url(${heroStrip(h)})`);
            document.documentElement.classList.add("rom-art");
            paintText();
            if (window.dw2r.font) window.dw2r.font.init(prg);
        },
        clear() {
            if (window.dw2r.font) window.dw2r.font.clear();
            prg = null;
            backdropUrls = {};
            applyBackdrop();
            document.documentElement.classList.remove("rom-art");
            document.querySelectorAll("[data-painted]").forEach(el => delete el.dataset.painted);
        },
        paint: paintText,
        backdrop(mode) { backdropMode = mode; applyBackdrop(); }
    };
})();

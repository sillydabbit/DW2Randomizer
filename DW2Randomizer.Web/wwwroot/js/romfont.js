// Builds a web font from the Dragon Warrior II font in the player's own ROM, so every bit of text
// on the page (labels, buttons, inputs, dropdowns) is in the game's lettering. Nothing of the game
// ships with the site: the glyphs are traced from the ROM in the browser.
//
// Each 8x8 tile becomes a TrueType glyph made of square pixels: 128 font units per pixel, 1024 per
// em, so the page shows it pixel-exact at font sizes that are multiples of 8px. Rows 0-6 sit above
// the baseline and row 7 is the descender, as in the game.
(function () {
    const FONT = 0x3043;  // PRG offset of the 1bpp font tiles (file offset 0x3053)

    // Character -> font tile, in the game's own encoding.
    const TILES = { "'": 0x67, "’": 0x67, "‘": 0x66, '"': 0x62, "“": 0x62, "”": 0x62,
        ",": 0x69, "-": 0x6A, ".": 0x6B, "&": 0x6C, "?": 0x6E, "!": 0x6F, ";": 0x70, ":": 0x74 };
    for (let i = 0; i < 10; i++) TILES[String(i)] = i;
    for (let i = 0; i < 26; i++) { TILES[String.fromCharCode(97 + i)] = 0x0A + i; TILES[String.fromCharCode(65 + i)] = 0x24 + i; }

    // Characters the game's font doesn't have, drawn here in the same 8x8, two-pixel-stroke style.
    const EXTRA = {
        "%": ["##....#.", "##...##.", "....##..", "...##...", "..##....", ".##..##.", "##...##.", "........"],
        "/": ["......#.", ".....##.", "....##..", "...##...", "..##....", ".##.....", "##......", "........"],
        "(": ["...##...", "..##....", ".##.....", ".##.....", ".##.....", "..##....", "...##...", "........"],
        ")": ["..##....", "...##...", "....##..", "....##..", "....##..", "...##...", "..##....", "........"],
        "+": ["........", "...##...", "...##...", ".######.", "...##...", "...##...", "........", "........"],
        "=": ["........", "........", ".######.", "........", ".######.", "........", "........", "........"],
        "_": ["........", "........", "........", "........", "........", "........", "........", "########"],
        "#": [".##.##..", "#######.", ".##.##..", ".##.##..", "#######.", ".##.##..", "........", "........"],
        "*": ["........", ".##.##..", "..###...", "#######.", "..###...", ".##.##..", "........", "........"],
        "<": ["....##..", "...##...", "..##....", ".##.....", "..##....", "...##...", "....##..", "........"],
        ">": ["..##....", "...##...", "....##..", ".....##.", "....##..", "...##...", "..##....", "........"],
    };

    const PX = 128, EM = 1024, ASC = 7 * PX, DESC = PX;

    // ---- Glyph outlines: runs of lit pixels, stacked runs merged into rectangles.
    function rects(rows) {
        const out = [], open = new Map();  // "x0,x1" -> rect still growing downward
        for (let r = 0; r < 8; r++) {
            const runs = [];
            for (let x = 0; x < 8;) {
                if (!rows[r][x]) { x++; continue; }
                let e = x; while (e < 8 && rows[r][e]) e++;
                runs.push(x + "," + e); x = e;
            }
            for (const [k, rc] of open) if (!runs.includes(k)) { out.push(rc); open.delete(k); }
            for (const k of runs) {
                if (open.has(k)) open.get(k).r1 = r + 1;
                else { const [x0, x1] = k.split(",").map(Number); open.set(k, { x0, x1, r0: r, r1: r + 1 }); }
            }
        }
        for (const rc of open.values()) out.push(rc);
        return out;
    }

    // One simple glyph: each rectangle is a clockwise contour (font y points up; row 6's bottom is y 0).
    function glyph(rows) {
        const rs = rows.length ? rects(rows) : [];
        if (!rs.length) return { data: new Uint8Array(0), points: 0, contours: 0, xMin: 0 };
        const pts = [];
        for (const { x0, x1, r0, r1 } of rs) {
            const X0 = x0 * PX, X1 = x1 * PX, top = (7 - r0) * PX, bot = (7 - r1) * PX;
            pts.push([X0, bot], [X0, top], [X1, top], [X1, bot]);
        }
        const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
        const w = new Writer();
        w.i16(rs.length); w.i16(Math.min(...xs)); w.i16(Math.min(...ys)); w.i16(Math.max(...xs)); w.i16(Math.max(...ys));
        for (let i = 0; i < rs.length; i++) w.u16(i * 4 + 3);
        w.u16(0);                               // no hinting instructions
        for (let i = 0; i < pts.length; i++) w.u8(1);  // on-curve, full 16-bit deltas
        let last = 0; for (const [x] of pts) { w.i16(x - last); last = x; }
        last = 0; for (const [, y] of pts) { w.i16(y - last); last = y; }
        return { data: w.bytes(), points: pts.length, contours: rs.length, xMin: Math.min(...xs),
                 box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] };
    }

    // ---- A tiny big-endian writer.
    class Writer {
        constructor() { this.a = []; }
        u8(v) { this.a.push(v & 255); }
        u16(v) { this.a.push((v >> 8) & 255, v & 255); }
        i16(v) { this.u16(v & 0xFFFF); }
        u32(v) { this.a.push((v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255); }
        tag(s) { for (const c of s) this.u8(c.charCodeAt(0)); }
        raw(b) { for (const v of b) this.a.push(v); }
        pad4() { while (this.a.length % 4) this.a.push(0); }
        get length() { return this.a.length; }
        bytes() { return Uint8Array.from(this.a); }
    }

    function checksum(b) {
        let s = 0;
        for (let i = 0; i < b.length; i += 4)
            s = (s + (((b[i] << 24) | ((b[i + 1] || 0) << 16) | ((b[i + 2] || 0) << 8) | (b[i + 3] || 0)) >>> 0)) >>> 0;
        return s;
    }

    function build(prg) {
        // Glyph list: .notdef, space, then every character we can draw.
        const chars = [];
        const bitmaps = [];
        const add = (ch, rows) => { chars.push(ch); bitmaps.push(rows); };
        for (const [ch, t] of Object.entries(TILES))
            add(ch, Array.from({ length: 8 }, (_, r) => Array.from({ length: 8 }, (_, c) => (prg[FONT + t * 8 + r] >> (7 - c)) & 1)));
        for (const [ch, rows] of Object.entries(EXTRA))
            add(ch, rows.map(s => [...s].map(c => c === "#" ? 1 : 0)));

        const glyphs = [glyph([]), glyph([])].map(g => ({ ...g, empty: true }));  // .notdef, space
        for (const b of bitmaps) glyphs.push(glyph(b));
        const codes = [[32, 1], ...chars.map((ch, i) => [ch.codePointAt(0), i + 2])].sort((a, b) => a[0] - b[0]);
        const n = glyphs.length;

        // glyf + loca
        const glyf = new Writer(), loca = new Writer();
        for (const g of glyphs) { loca.u32(glyf.length); glyf.raw(g.data); glyf.pad4(); }
        loca.u32(glyf.length);
        const boxes = glyphs.filter(g => g.box).map(g => g.box);
        const xMin = Math.min(...boxes.map(b => b[0])), yMin = Math.min(...boxes.map(b => b[1]));
        const xMax = Math.max(...boxes.map(b => b[2])), yMax = Math.max(...boxes.map(b => b[3]));

        const head = new Writer();
        head.u32(0x00010000); head.u32(0x00010000); head.u32(0); head.u32(0x5F0F3CF5);
        head.u16(0x000B); head.u16(EM); head.u32(0); head.u32(0); head.u32(0); head.u32(0);
        head.i16(xMin); head.i16(yMin); head.i16(xMax); head.i16(yMax);
        head.u16(0); head.u16(8); head.i16(2); head.i16(1); head.i16(0);

        const hhea = new Writer();
        hhea.u32(0x00010000); hhea.i16(ASC); hhea.i16(-DESC); hhea.i16(0); hhea.u16(EM);
        hhea.i16(0); hhea.i16(0); hhea.i16(xMax); hhea.i16(1); hhea.i16(0); hhea.i16(0);
        for (let i = 0; i < 4; i++) hhea.i16(0);
        hhea.i16(0); hhea.u16(n);

        const maxp = new Writer();
        maxp.u32(0x00010000); maxp.u16(n);
        maxp.u16(Math.max(...glyphs.map(g => g.points))); maxp.u16(Math.max(...glyphs.map(g => g.contours)));
        maxp.u16(0); maxp.u16(0); maxp.u16(2);
        for (let i = 0; i < 8; i++) maxp.u16(0);

        const os2 = new Writer();
        os2.u16(4); os2.i16(EM); os2.u16(400); os2.u16(5); os2.u16(0);
        for (const v of [512, 512, 0, 128, 512, 512, 0, 512, 128, 384]) os2.i16(v);
        os2.i16(0); for (let i = 0; i < 10; i++) os2.u8(0);
        os2.u32(1); os2.u32(0); os2.u32(0); os2.u32(0); os2.tag("NONE");
        os2.u16(0x40); os2.u16(codes[0][0]); os2.u16(Math.min(0xFFFF, codes[codes.length - 1][0]));
        os2.i16(ASC); os2.i16(-DESC); os2.i16(0); os2.u16(ASC); os2.u16(DESC);
        os2.u32(1); os2.u32(0); os2.i16(5 * PX); os2.i16(7 * PX); os2.u16(0); os2.u16(32); os2.u16(1);

        const hmtx = new Writer();
        for (const g of glyphs) { hmtx.u16(EM); hmtx.i16(g.xMin); }

        // cmap: format 4, one segment per character plus the closing 0xFFFF segment.
        const segs = [...codes.map(([c, g]) => [c, c, g - c]), [0xFFFF, 0xFFFF, 1]];
        const sc = segs.length, sr = 2 * 2 ** Math.floor(Math.log2(sc));
        const sub = new Writer();
        sub.u16(4); sub.u16(16 + sc * 8); sub.u16(0);
        sub.u16(sc * 2); sub.u16(sr); sub.u16(Math.log2(sr / 2)); sub.u16(sc * 2 - sr);
        segs.forEach(s => sub.u16(s[1])); sub.u16(0);
        segs.forEach(s => sub.u16(s[0])); segs.forEach(s => sub.i16(s[2])); segs.forEach(() => sub.u16(0));
        const cmap = new Writer();
        cmap.u16(0); cmap.u16(1); cmap.u16(3); cmap.u16(1); cmap.u32(12); cmap.raw(sub.bytes());

        const name = new Writer(), strs = [[1, "DW2 ROM"], [2, "Regular"], [3, "DW2 ROM"], [4, "DW2 ROM"], [6, "DW2ROM"]];
        name.u16(0); name.u16(strs.length); name.u16(6 + strs.length * 12);
        let off = 0;
        for (const [id, s] of strs) { name.u16(3); name.u16(1); name.u16(0x409); name.u16(id); name.u16(s.length * 2); name.u16(off); off += s.length * 2; }
        for (const [, s] of strs) for (const c of s) name.u16(c.charCodeAt(0));

        const post = new Writer();
        post.u32(0x00030000); post.u32(0); post.i16(-PX); post.i16(PX / 2); post.u32(1);
        for (let i = 0; i < 4; i++) post.u32(0);

        // Assemble: directory sorted by tag, tables 4-byte aligned, then the head checksum adjustment.
        const tables = [["OS/2", os2], ["cmap", cmap], ["glyf", glyf], ["head", head], ["hhea", hhea],
                        ["hmtx", hmtx], ["loca", loca], ["maxp", maxp], ["name", name], ["post", post]];
        const nt = tables.length, es = Math.floor(Math.log2(nt)), sRange = 16 * 2 ** es;
        const font = new Writer();
        font.u32(0x00010000); font.u16(nt); font.u16(sRange); font.u16(es); font.u16(nt * 16 - sRange);
        let offset = 12 + nt * 16, headOffset = 0;
        const bodies = tables.map(([t, w]) => [t, w.bytes()]);
        for (const [t, b] of bodies) {
            font.tag(t); font.u32(checksum(b)); font.u32(offset); font.u32(b.length);
            if (t === "head") headOffset = offset;
            offset += (b.length + 3) & ~3;
        }
        for (const [, b] of bodies) { font.raw(b); font.pad4(); }
        const out = font.bytes();
        const adj = (0xB1B0AFBA - checksum(out)) >>> 0;
        out.set([adj >>> 24, (adj >>> 16) & 255, (adj >>> 8) & 255, adj & 255], headOffset + 8);
        return out;
    }

    let face = null;

    window.dw2r = window.dw2r || {};
    window.dw2r.font = {
        // Builds the font from the PRG data (header removed) and switches the page to it.
        async init(prg) {
            try {
                if (face) document.fonts.delete(face);
                face = new FontFace("DW2 ROM", build(prg).buffer);
                await face.load();
                document.fonts.add(face);
                document.documentElement.classList.add("rom-font");
            } catch (e) {
                console.warn("Couldn't build the ROM font; keeping the fallback font.", e);
            }
        },
        clear() {
            if (face) document.fonts.delete(face);
            face = null;
            document.documentElement.classList.remove("rom-font");
        },
        build  // exposed for testing
    };
})();

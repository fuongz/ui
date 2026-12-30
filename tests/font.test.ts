// The code font's own file, read byte by byte: no browser, so neither a copy of
// the font installed on this machine nor a fallback can answer for it.
import { describe, expect, test } from "bun:test";
import { join } from "node:path";
import { brotliDecompressSync } from "node:zlib";

const file = join(
  import.meta.dir,
  "../src/assets/fonts/ioskeley-mono-latin-400.woff2",
);

// The tables of a WOFF2 file, and whether each is stored transformed.
// https://www.w3.org/TR/WOFF2/
function tables(data: Buffer) {
  const KNOWN =
    "cmap head hhea hmtx maxp name OS/2 post cvt_ fpgm glyf loca prep CFF_ VORG EBDT EBLC gasp hdmx kern LTSH PCLT VDMX vhea vmtx BASE GDEF GPOS GSUB".split(
      " ",
    );
  let at = 48;
  const byte = () => data.readUInt8(at++);
  const base128 = () => {
    let value = 0;
    let next: number;
    do {
      next = byte();
      value = value * 128 + (next & 127);
    } while (next & 128);
    return value;
  };
  const entries = Array.from({ length: data.readUInt16BE(12) }, () => {
    const flags = byte();
    let tag = KNOWN[flags & 63];
    if ((flags & 63) === 63) {
      tag = data.toString("latin1", at, at + 4);
      at += 4;
    }
    const version = flags >> 6;
    // For glyf and loca, version 0 is the transform; for the rest, none.
    const transformed =
      tag === "glyf" || tag === "loca" ? version === 0 : version !== 0;
    const length = base128();
    return { tag, transformed, length: transformed ? base128() : length };
  });
  const all = brotliDecompressSync(
    data.subarray(at, at + data.readUInt32BE(20)),
  );
  let start = 0;
  return new Map(
    entries.map(({ tag, transformed, length }) => {
      const table = all.subarray(start, start + length);
      start += length;
      return [tag, { table, transformed }];
    }),
  );
}

// Each character the font holds, and its advance in font units.
async function advances() {
  const found = tables(Buffer.from(await Bun.file(file).arrayBuffer()));
  const get = (tag: string) => {
    const entry = found.get(tag);
    if (!entry) throw new Error(`no ${tag} table`);
    return entry;
  };
  const hmtx = get("hmtx");
  const count = get("hhea").table.readUInt16BE(34);
  // Transformed, it is a flags byte and then the advances alone.
  const advance = (glyph: number) => {
    const index = Math.min(glyph, count - 1);
    return hmtx.table.readUInt16BE(
      hmtx.transformed ? 1 + index * 2 : index * 4,
    );
  };

  const cmap = get("cmap").table;
  const glyphs = new Map<number, number>();
  for (let i = 0; i < cmap.readUInt16BE(2); i++) {
    const sub = cmap.subarray(cmap.readUInt32BE(8 + i * 8));
    const format = sub.readUInt16BE(0);
    if (format === 4) {
      const size = sub.readUInt16BE(6);
      for (let s = 0; s < size; s += 2) {
        const end = sub.readUInt16BE(14 + s);
        const start = sub.readUInt16BE(16 + size + s);
        const delta = sub.readUInt16BE(16 + size * 2 + s);
        const rangeAt = 16 + size * 3 + s;
        const range = sub.readUInt16BE(rangeAt);
        for (let code = start; code <= end && code !== 0xffff; code++) {
          let glyph = range
            ? sub.readUInt16BE(rangeAt + range + (code - start) * 2)
            : code;
          if (!range || glyph) glyph = (glyph + delta) & 0xffff;
          if (glyph) glyphs.set(code, glyph);
        }
      }
    } else if (format === 12) {
      for (let g = 0; g < sub.readUInt32BE(12); g++) {
        const [start, end, first] = [0, 4, 8].map((n) =>
          sub.readUInt32BE(16 + g * 12 + n),
        ) as [number, number, number];
        for (let code = start; code <= end; code++)
          glyphs.set(code, first + code - start);
      }
    } else if (format !== 6 && format !== 0 && format !== 14) {
      throw new Error(`cmap format ${format} is not read here`);
    }
  }
  return {
    unitsPerEm: get("head").table.readUInt16BE(18),
    of: new Map(
      [...glyphs].map(([code, glyph]) => [
        String.fromCodePoint(code),
        advance(glyph),
      ]),
    ),
  };
}

describe("the code font's file", () => {
  test("holds ASCII and the arrows, and not the key symbols", async () => {
    const { of } = await advances();
    const ascii = Array.from({ length: 95 }, (_, i) =>
      String.fromCharCode(32 + i),
    );
    for (const char of [...ascii, ..."⇧←↑→↓—…‰"])
      expect(of.has(char)).toBe(true);
    for (const char of "⌘⌥⌃⌫⌦↵⏎⇥␣") expect(of.has(char)).toBe(false);
  });

  test("every character is one column, or takes no room by its kind", async () => {
    const { unitsPerEm, of } = await advances();
    expect(unitsPerEm).toBe(1000);
    // Combining marks, and the invisible format and separator characters.
    const unseen = /[\p{Mn}\p{Cf}\p{Zl}\p{Zp}]/u;
    const wrong = [...of].filter(
      ([char, width]) => width !== 600 && !(width === 0 && unseen.test(char)),
    );
    expect(wrong).toEqual([]);
    expect(of.size).toBeGreaterThan(290);
  });
});

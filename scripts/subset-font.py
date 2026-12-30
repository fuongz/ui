# Trims Ioskeley Mono Regular for the site: Latin and a few symbols, no
# ligatures, and one column for every character (the font's own NWID forms).
# uv run --no-project --with fonttools --with brotli python -I scripts/subset-font.py IN OUT
import sys
from fontTools import subset
from fontTools.ttLib import TTFont

src, out = sys.argv[1:3]
RANGES = ("U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,"
          "U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2190-2193,U+2212,"
          "U+2215,U+21E7,U+FEFF,U+FFFD")
font = TTFont(src)
gsub = font["GSUB"].table
narrow = {}
for record in gsub.FeatureList.FeatureRecord:
    if record.FeatureTag != "NWID":
        continue
    for index in record.Feature.LookupListIndex:
        for table in gsub.LookupList.Lookup[index].SubTable:
            narrow.update(getattr(getattr(table, "ExtSubTable", table), "mapping", {}))
for table in font["cmap"].tables:
    if table.isUnicode():
        for code, glyph in list(table.cmap.items()):
            table.cmap[code] = narrow.get(glyph, glyph)
options = subset.Options()
options.flavor = "woff2"
options.layout_features = ["ccmp", "locl", "mark", "mkmk"]
cutter = subset.Subsetter(options)
cutter.populate(unicodes=subset.parse_unicodes(RANGES))
cutter.subset(font)
subset.save_font(font, out, options)
font = TTFont(out)
odd = {hex(c): font["hmtx"][g][0] for c, g in font.getBestCmap().items() if font["hmtx"][g][0] not in (0, 600)}
print("characters", len(font.getBestCmap()), "not one column:", odd)

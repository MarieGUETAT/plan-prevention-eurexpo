import sys
from fontTools.ttLib import TTFont, newTable
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
def conv(src,dst):
    f=TTFont(src); go=f.getGlyphOrder(); gs=f.getGlyphSet(); glyf={}
    for n in go:
        pen=TTGlyphPen(gs); gs[n].draw(Cu2QuPen(pen,1.0,reverse_direction=True)); glyf[n]=pen.glyph()
    f["loca"]=newTable("loca"); t=f["glyf"]=newTable("glyf"); t.glyphOrder=go; t.glyphs=glyf
    del f["CFF "]
    if "VORG" in f: del f["VORG"]
    f["maxp"]=newTable("maxp"); m=f["maxp"]; m.tableVersion=0x00010000; m.maxZones=1
    for a in ("maxTwilightPoints","maxStorage","maxFunctionDefs","maxInstructionDefs","maxStackElements","maxSizeOfInstructions","maxComponentElements"): setattr(m,a,0)
    m.maxZones=1
    f["post"].formatType=2.0; f["post"].extraNames=[]; f["post"].mapping={}; f["post"].glyphOrder=go
    f["head"].glyphDataFormat=0
    f.sfntVersion="\x00\x01\x00\x00"
    f.save(dst)
for w in ["Regular","Bold"]:
    conv(f"assets/Inter-{w}.otf",f"assets/Inter-{w}.ttf")

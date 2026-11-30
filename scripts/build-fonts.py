#!/usr/bin/env python3
"""
按站内实际用字裁剪中文字体，输出到 public/fonts/*.woff2，让所有访客看到与设计稿一致的字形。

用法（在本机有 Noto CJK / 霞鹜文楷 的前提下，新增大量内容后重新执行一次即可）：
    PYTHONPATH=/path/to/brotli python3 scripts/build-fonts.py

说明：
- 字体源文件不进仓库，只提交裁剪后的 woff2（均为 SIL OFL 协议，可再分发）。
- 新增内容里若出现尚未收录的汉字，浏览器会自动回退到系统字体，不影响阅读；重新执行本脚本即可补齐。
"""
import pathlib
import re
import sys

from fontTools import subset
from fontTools.ttLib import TTCollection, TTFont

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "fonts"
OUT.mkdir(parents=True, exist_ok=True)

NOTO = pathlib.Path("/usr/share/fonts/opentype/noto")
LXGW = pathlib.Path("/usr/share/fonts/truetype/lxgw-wenkai")

# 1) 收集站内全部用字（页面、内容、数据、脚本里的字符串）
chars = set()
for p in (ROOT / "src").rglob("*"):
    if p.suffix in {".astro", ".md", ".json", ".ts", ".css", ".mjs"}:
        chars.update(p.read_text(encoding="utf-8", errors="ignore"))
# 基本拉丁、常用标点、数学与箭头符号
chars.update(chr(c) for c in range(0x20, 0x7F))
chars.update("，。、；：？！“”‘’（）【】《》—…·×÷→←↑↓↗↘✓✕●▲■□◆◇※§¶°±≥≤≠≈∞§％‰℃")
chars = {c for c in chars if c.strip() or c == " "}
text = "".join(sorted(chars))
print(f"收集到 {len(chars)} 个不同字符")


def extract_sc(ttc_name: str) -> TTFont:
    coll = TTCollection(str(NOTO / ttc_name))
    for f in coll.fonts:
        if f["name"].getDebugName(1) in {"Noto Serif CJK SC", "Noto Sans CJK SC"}:
            return f
    raise RuntimeError(f"{ttc_name} 中没有找到 SC 字形")


def make(font: TTFont, out_name: str) -> None:
    opts = subset.Options()
    opts.flavor = "woff2"
    opts.layout_features = ["kern", "palt", "vert", "vrt2", "locl", "ccmp", "liga"]
    opts.name_IDs = [0, 1, 2, 3, 4, 6, 13, 14]  # 保留版权与 OFL 协议说明
    opts.notdef_outline = True
    opts.glyph_names = False
    opts.hinting = False
    opts.desubroutinize = True
    sub = subset.Subsetter(opts)
    sub.populate(text=text)
    sub.subset(font)
    target = OUT / out_name
    font.flavor = "woff2"
    font.save(str(target))
    print(f"{out_name}: {target.stat().st_size / 1024:.0f} KB")


make(extract_sc("NotoSerifCJK-Bold.ttc"), "serif-sc-bold.woff2")
make(extract_sc("NotoSansCJK-Regular.ttc"), "sans-sc-regular.woff2")
make(extract_sc("NotoSansCJK-Bold.ttc"), "sans-sc-bold.woff2")
make(TTFont(str(LXGW / "LXGWWenKai-Regular.ttf")), "kai-regular.woff2")

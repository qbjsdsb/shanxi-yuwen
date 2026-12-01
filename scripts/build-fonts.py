#!/usr/bin/env python3
"""
按站内实际用字定向裁剪中文字体，输出到 public/fonts/*.woff2：
- serif-sc-bold.woff2：仅收录站内衬线标题/印章/指标/题面/表头实际用字（从 dist/ 或 src/ 自动提取）
- kai-regular.woff2：仅收录文学短评样文（SoloWorkbench / solo-samples.json）实际用字
正文无衬线字体使用系统原生思源黑/苹方/微软雅黑，免除 1.4MB 正文字体下载并消除首屏闪烁。

用法（需先执行一次 npm run build 以生成 dist/，再执行本脚本）：
    PYTHONPATH=/path/to/brotli python3 scripts/build-fonts.py
"""
from html.parser import HTMLParser
import pathlib

from fontTools import subset
from fontTools.ttLib import TTCollection, TTFont

ROOT = pathlib.Path(__file__).resolve().parent.parent
DIST = ROOT / "dist"
OUT = ROOT / "public" / "fonts"
OUT.mkdir(parents=True, exist_ok=True)

NOTO = pathlib.Path("/usr/share/fonts/opentype/noto")
LXGW = pathlib.Path("/usr/share/fonts/truetype/lxgw-wenkai")

COMMON_ASCII = "".join(chr(c) for c in range(0x20, 0x7F))
COMMON_PUNCT = "，。、；：？！“”‘’（）【】《》〈〉—…·×÷→←↑↓↗↘✓✕●▲■□◆◇※§¶°±≥≤≠≈∞％‰℃"

SERIF_TAGS = {"h1", "h2", "h3", "h4", "h5", "h6", "strong", "dt", "th", "summary", "figcaption", "caption"}
SERIF_CLASSES = {
    "brand-seal", "brand-text", "footer-seal", "footer-title", "exec-num",
    "pres-metric-val", "pres-title", "cover-title", "slide-title",
    "proof-new", "proof-title", "book-title", "cl-tile-name",
    "page-title", "section-title", "ic-title", "roadmap-num",
}


class SerifCharCollector(HTMLParser):
    def __init__(self):
        super().__init__()
        self.depth = 0
        self.stack = []
        self.chars = set()

    def handle_starttag(self, tag, attrs):
        d = dict(attrs)
        cls = set((d.get("class") or "").split())
        active = (tag in SERIF_TAGS) or bool(cls & SERIF_CLASSES)
        self.stack.append(active)
        if active:
            self.depth += 1

    def handle_endtag(self, tag):
        if self.stack:
            if self.stack.pop():
                self.depth -= 1

    def handle_data(self, data):
        if self.depth > 0:
            self.chars.update(data)


def collect_serif_chars() -> str:
    chars = set(COMMON_ASCII + COMMON_PUNCT)
    if DIST.exists():
        for html_file in DIST.rglob("*.html"):
            parser = SerifCharCollector()
            parser.feed(html_file.read_text(encoding="utf-8", errors="ignore"))
            chars.update(parser.chars)
        # 动态渲染的检索/交互标题也从索引 JSON 纳入
        for js_index in [DIST / "exams" / "question-index.json", DIST / "textbooks" / "unit-index.json"]:
            if js_index.exists():
                import json
                data = json.loads(js_index.read_text(encoding="utf-8"))
                for row in data:
                    chars.update(str(row.get("t", "")))
                    chars.update(str(row.get("lbl", "")))
                    chars.update(str(row.get("sh", "")))
    else:
        for p in (ROOT / "src").rglob("*"):
            if p.suffix in {".astro", ".md", ".json", ".ts"}:
                chars.update(p.read_text(encoding="utf-8", errors="ignore"))
    # 补充品牌、年号与高频数字汉字
    chars.update("三晋语研山西初中语文教研档案直达原题单元一二三四五六七八九十百千万上下册")
    chars = {c for c in chars if c.strip() or c == " "}
    return "".join(sorted(chars))


def collect_kai_chars() -> str:
    chars = set(COMMON_ASCII + COMMON_PUNCT)
    for rel in ["src/components/SoloWorkbench.astro", "src/data/solo-samples.json"]:
        p = ROOT / rel
        if p.exists():
            chars.update(p.read_text(encoding="utf-8", errors="ignore"))
    chars = {c for c in chars if c.strip() or c == " "}
    return "".join(sorted(chars))


def extract_sc(ttc_name: str) -> TTFont:
    coll = TTCollection(str(NOTO / ttc_name))
    for f in coll.fonts:
        if f["name"].getDebugName(1) in {"Noto Serif CJK SC", "Noto Sans CJK SC"}:
            return f
    raise RuntimeError(f"{ttc_name} 中没有找到 SC 字形")


def make(font: TTFont, text: str, out_name: str) -> None:
    opts = subset.Options()
    opts.flavor = "woff2"
    opts.layout_features = ["kern", "palt", "vert", "vrt2", "locl", "ccmp", "liga"]
    opts.name_IDs = [0, 1, 2, 3, 4, 6, 13, 14]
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
    print(f"{out_name}: {len(text)} chars -> {target.stat().st_size / 1024:.0f} KB")


serif_text = collect_serif_chars()
kai_text = collect_kai_chars()
make(extract_sc("NotoSerifCJK-Bold.ttc"), serif_text, "serif-sc-bold.woff2")
make(TTFont(str(LXGW / "LXGWWenKai-Regular.ttf")), kai_text, "kai-regular.woff2")

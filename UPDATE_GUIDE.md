# 「三晋语研」网站长期维护与迭代指南

本网站采用 **Astro 静态内容集合 + GitHub Actions 自动部署 + Google Drive 云端大文件托管** 架构。未来无论是新增一节日常备课、追加 2027/2028 年度中考复盘，还是上架新的 Word/PDF 课件，都只需 3 分钟完成更新。

---

## 一、如何新增一节课的教学设计 / 逐字稿 / 课堂实录？

1. 复制 `templates/01_新课教学设计模板.md` 到 `src/content/lessons/` 目录，按 `年级-篇目-课型.md` 命名（例如 `g8a-sanxia-design.md`）。
2. 修改文件顶部的元数据（`grade` 可选 `七上` / `七下` / `八上` / `八下` / `九上` / `九下` / `中考专题`；`genre` 可选 `古诗词` / `文言文` / `现代散文` / `小说` / `议论文` / `说明文` / `整本书` / `写作` / `综合实践`；`lessonType` 可选 `教研全案` / `教学设计` / `无生试讲` / `课堂实录` / `专题精讲`）。
3. 推送到 GitHub：
   ```bash
   git add .
   git commit -m "新增《三峡》教学设计"
   git push
   ```
4. 等待约 30 秒，GitHub Actions 会自动重新编译网站并更新全站中文搜索索引，新课会自动出现在 `/lessons/` 筛选列表与全站搜索中。

---

## 二、如何新增一篇中考研报、示范卷或教材笔记？

- **中考与学科研报**：放入 `src/content/research/`（参考 `templates/02_深度研报模板.md`）。
- **原创示范卷 / 模考精析**：放入 `src/content/exams/`（参考 `templates/03_原创示范卷模板.md`）。
- **教材研究**：放入 `src/content/textbooks/`。
- **高清图表**：把新 PNG/SVG 放进 `public/charts/`，在 Markdown 里用 `![图注](/shanxi-yuwen/charts/文件名.png)` 引用。

---

## 三、2027 / 2028 新真题公布后，如何更新全站雷达与图表？

所有交互雷达与统计表都由 `src/data/` 下的结构化 JSON 驱动，无需改写页面代码：
- **`src/data/yearly-stats.json`**：在 `yearly` 数组末尾追加新一年的编码对象，全站量化对比表自动刷新。
- **`src/data/classics-60.json`**：把当年考过的古诗文条目 `status` 从 `"zero"` 改为 `"tested"` 或 `"dictation-only"`，并在 `years` 追加年份，60 篇交互热力雷达即刻更新。
- **`src/data/books-12.json`**：更新对应名著的 `count` 与备注。
- **`src/data/errata.json`**：发现新勘误直接追加一条记录。

---

## 四、如何在 Google Drive 上架新资料并同步到「资料云库」？

1. 把新的 `.pdf` / `.docx` / `.pptx` 上传到你的 Google Drive 主目录 **`初中语文教研与教学资料库/`** 对应子文件夹（主目录已设为公开只读，放进去的文件自动继承公开可读权限）。
2. 复制文件 ID（链接 `https://drive.google.com/file/d/<文件ID>/view` 中间的那串字符）。
3. 打开 `src/data/resources.json`，在 `files` 数组追加一条记录，`git push` 即可在 `/downloads/` 上架。

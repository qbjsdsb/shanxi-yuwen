import { renderInteractiveChartHtml } from './charts-render.mjs';

const CHART_PNG_MAP = [
  { match: '图1_', kind: 'evolution' },
  { match: '图2_', kind: 'structure' },
  { match: '图3_', kind: 'policy' },
  { match: '图4_', kind: 'dictation' },
  { match: '图5_', kind: 'national' },
];

/**
 * Remark 插件：将 Markdown 中的交互图表标记（<!-- chart:kind | 标题 -->）
 * 或旧版 PNG 统计图引用，在构建时直接转换为原生交互式矢量图表（零截图）。
 */
export default function remarkInteractiveCharts() {
  return (tree) => {
    function transformChildren(node) {
      if (!node || !Array.isArray(node.children)) return;
      for (let i = 0; i < node.children.length; i++) {
        const child = node.children[i];

        // 1. 识别 <!-- chart:kind | 可选标题 --> 注释节点
        if (child.type === 'html' && typeof child.value === 'string') {
          const m = child.value.trim().match(/^<!--\s*chart:([a-z0-9-]+)(?:\s*\|\s*(.+?))?\s*-->$/i);
          if (m) {
            const kind = m[1].toLowerCase();
            const caption = m[2]?.trim() || '';
            const html = renderInteractiveChartHtml(kind, { captionOverride: caption });
            if (html) {
              node.children[i] = { type: 'html', value: html };
              continue;
            }
          }
        }

        // 2. 兜底拦截任何指向 /charts/图*.png 的旧式截图段落
        if (
          child.type === 'paragraph' &&
          Array.isArray(child.children) &&
          child.children.length === 1 &&
          child.children[0].type === 'image'
        ) {
          const img = child.children[0];
          const url = decodeURIComponent(String(img.url || ''));
          const hit = CHART_PNG_MAP.find((item) => url.includes(item.match));
          if (hit) {
            const html = renderInteractiveChartHtml(hit.kind, {
              captionOverride: img.alt || '',
            });
            if (html) {
              node.children[i] = { type: 'html', value: html };
              continue;
            }
          }
        }

        transformChildren(child);
      }
    }

    transformChildren(tree);
  };
}

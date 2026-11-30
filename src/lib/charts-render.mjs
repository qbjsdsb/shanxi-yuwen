import stats from '../data/yearly-stats.json' with { type: 'json' };
import textbooks from '../data/textbooks-6.json' with { type: 'json' };

function esc(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function renderDataTable(caption, headers, rows) {
  return `
    <div class="ic-table-drawer" hidden>
      <div class="table-wrap" tabindex="0" role="region" aria-label="${esc(caption)}">
        <table class="data-table" data-ic-datatable>
          <caption class="visually-hidden">${esc(caption)}</caption>
          <thead>
            <tr>${headers.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr>
          </thead>
          <tbody>
            ${rows
              .map(
                (r) =>
                  `<tr>${r
                    .map((cell) => {
                      if (typeof cell === 'object' && cell !== null) {
                        const dv = cell.value !== undefined ? ` data-value="${esc(cell.value)}"` : '';
                        return `<td${dv} class="${cell.cls || ''}">${esc(cell.text)}</td>`;
                      }
                      return `<td>${esc(cell)}</td>`;
                    })
                    .join('')}</tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderTabs(tabs) {
  if (!tabs || tabs.length === 0) return '';
  return `
    <div class="ic-tabs" role="tablist" aria-label="图表视图切换">
      ${tabs
        .map(
          (t, i) =>
            `<button type="button" class="ic-tab" role="tab" data-ic-tab="${esc(t.id)}" aria-selected="${i === 0 ? 'true' : 'false'}" tabindex="${i === 0 ? '0' : '-1'}">${esc(t.label)}</button>`
        )
        .join('')}
    </div>
  `;
}

function renderFoot({ source, compact = false, inDeck = false, tableId }) {
  if (compact) {
    return `
      <div class="ic-foot">
        <span>${esc(source)} · 悬停或点击图元查看明细</span>
      </div>
    `;
  }
  return `
    <div class="ic-foot">
      <span>${esc(source)} · 悬停或点击图元查看明细</span>
      <div class="ic-foot-tools no-print">
        <button type="button" class="ic-foot-btn" data-ic-toggle-table aria-expanded="false" aria-controls="${esc(tableId)}">查看数据表</button>
        <button type="button" class="ic-foot-btn" data-ic-export-svg>导出 SVG</button>
        ${inDeck ? '' : `<button type="button" class="ic-foot-btn" data-ic-zoom>放大精览</button>`}
      </div>
    </div>
  `;
}

/* ============================================================================
   图 1：客观选择退至 1 分，中高阶思维攀升至 84.2% (evolution)
   单图满幅大字展示，页签切换：布鲁姆三层认知结构 ↔ 客观选择出清曲线
   ============================================================================ */
function renderEvolution({ compact = false, inDeck = false, captionOverride = '' }) {
  const years = stats.yearly;
  const uid = `ic-evo-${Math.random().toString(36).slice(2, 7)}`;

  const itemsPayload = years.map((y) => ({
    key: String(y.year),
    title: `${y.year} 年山西中考语文`,
    tag: y.arch,
    metrics: [
      `客观择序：${y.objectiveScore} 分（${y.objectivePct}%）`,
      `纯主观：${(100 - y.objectivePct).toFixed(2)}%`,
      `低阶：${y.lowOrder} 分 (${y.lowPct}%)`,
      `中阶：${y.midOrder} 分 (${y.midPct}%)`,
      `高阶：${y.highOrder} 分 (${y.highPct}%)`,
      `中高阶合计：${y.midHighPct}%`,
    ],
    desc: `${y.objectiveNote}；第 2 题：${y.q2}。`,
  }));

  // View 1: Bloom 3-tier full-width stacked columns (760 x 268)
  const bBaseY = 222;
  const bTotalH = 166;
  const bStartX = 94;
  const bStep = 108;

  const bloomSvg = `
    <svg class="ic-svg" viewBox="0 0 760 266" role="img" aria-label="2021至2026年山西中考语文布鲁姆认知三层占比：中高阶由75.0%升至84.2%，低阶由25.0%降至15.8%">
      ${[0, 25, 50, 75, 100]
        .map((t) => {
          const ty = bBaseY - Math.round((t / 100) * bTotalH);
          return `
            <line x1="56" y1="${ty}" x2="736" y2="${ty}" class="${t === 0 ? 'ic-axis' : 'ic-grid'}" />
            <text x="48" y="${ty + 4}" text-anchor="end" class="ic-tick">${t}%</text>
          `;
        })
        .join('')}

      ${years
        .map((y, i) => {
          const x = bStartX + i * bStep;
          const w = 54;
          const lowH = Math.round((y.lowPct / 100) * bTotalH);
          const midH = Math.round((y.midPct / 100) * bTotalH);
          const highH = bTotalH - lowH - midH;

          const lowY = bBaseY - lowH;
          const midY = lowY - midH;
          const highY = midY - highH;
          const is2026 = y.year === 2026;

          return `
            <g data-item="${y.year}" tabindex="0" role="button" aria-label="${y.year}年：低阶${y.lowPct}%，中阶${y.midPct}%，高阶${y.highPct}%，中高阶合计${y.midHighPct}%">
              <rect x="${x - 16}" y="22" width="${w + 32}" height="232" class="ic-hit" />
              <rect x="${x}" y="${lowY}" width="${w}" height="${lowH}" class="c-muted" />
              <rect x="${x}" y="${midY}" width="${w}" height="${midH}" class="c-indigo" opacity="0.86" />
              <rect x="${x}" y="${highY}" width="${w}" height="${highH}" rx="2" class="${is2026 ? 'c-accent' : 'c-ink'}" opacity="${is2026 ? '0.94' : '0.84'}" />

              <text x="${x + w / 2}" y="${lowY + lowH / 2 + 4}" text-anchor="middle" class="ic-on-muted">${y.lowPct}%</text>
              <text x="${x + w / 2}" y="${midY + midH / 2 + 4}" text-anchor="middle" class="ic-on-bar">${y.midPct}%</text>
              <text x="${x + w / 2}" y="${highY + highH / 2 + 4}" text-anchor="middle" class="ic-on-bar">${y.highPct}%</text>

              <text x="${x + w / 2}" y="${highY - 12}" text-anchor="middle" class="${is2026 ? 'ic-val-accent' : 'ic-val'}">${y.midHighPct}%</text>
              <text x="${x + w / 2}" y="${bBaseY + 22}" text-anchor="middle" class="ic-yr">${y.year}</text>
              <text x="${x + w / 2}" y="${bBaseY + 38}" text-anchor="middle" class="ic-tick">${y.archGen}版</text>
            </g>
          `;
        })
        .join('')}
    </svg>
  `;

  // View 2: Objective score drop full-width bar + curve (760 x 266)
  const oBaseY = 220;
  const oMaxH = 160;
  const oStartX = 94;
  const oStep = 108;
  const objPts = years
    .map((y, i) => {
      const h = Math.max(Math.round((y.objectiveScore / 8) * oMaxH), 14);
      return `${oStartX + i * oStep + 27},${oBaseY - h}`;
    })
    .join(' ');

  const objSvg = `
    <svg class="ic-svg" viewBox="0 0 760 266" role="img" aria-label="2021至2026年山西中考语文客观选择题分值由8分降至1分，2024起传统四选一清零">
      ${[0, 2, 4, 6, 8]
        .map((t) => {
          const ty = oBaseY - Math.round((t / 8) * oMaxH);
          return `
            <line x1="56" y1="${ty}" x2="736" y2="${ty}" class="${t === 0 ? 'ic-axis' : 'ic-grid'}" />
            <text x="48" y="${ty + 4}" text-anchor="end" class="ic-tick">${t}分</text>
          `;
        })
        .join('')}

      <line x1="398" y1="36" x2="398" y2="${oBaseY}" class="ic-divider" />
      <text x="410" y="54" class="ic-lbl-strong" style="font-size:12.5px;">2024 起传统「四选一」清零</text>
      <text x="410" y="72" class="ic-note">2025—2026 仅余 1 分字典义项择序（纯主观 99.17%）</text>

      <polyline points="${objPts}" class="s-accent" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />

      ${years
        .map((y, i) => {
          const x = oStartX + i * oStep;
          const w = 54;
          const h = Math.max(Math.round((y.objectiveScore / 8) * oMaxH), 14);
          const barY = oBaseY - h;
          const cls = y.year >= 2025 ? 'c-accent' : y.year === 2024 ? 'c-indigo' : 'c-slate';
          return `
            <g data-item="${y.year}" tabindex="0" role="button" aria-label="${y.year}年：客观分${y.objectiveScore}分（占${y.objectivePct}%），${y.objectiveNote}">
              <rect x="${x - 16}" y="22" width="${w + 32}" height="232" class="ic-hit" />
              <rect x="${x}" y="${barY}" width="${w}" height="${h}" rx="2" class="${cls}" opacity="${y.year >= 2024 ? '0.92' : '0.72'}" />
              <circle cx="${x + w / 2}" cy="${barY}" r="4.5" class="c-accent" stroke="var(--bg)" stroke-width="2" />
              <text x="${x + w / 2}" y="${barY - 12}" text-anchor="middle" class="${y.year >= 2025 ? 'ic-val-accent' : 'ic-val'}">${y.objectiveScore} 分</text>
              <text x="${x + w / 2}" y="${oBaseY + 22}" text-anchor="middle" class="ic-yr">${y.year}</text>
              <text x="${x + w / 2}" y="${oBaseY + 38}" text-anchor="middle" class="ic-tick">${y.objectivePct}%</text>
            </g>
          `;
        })
        .join('')}
    </svg>
  `;

  const tableHtml = renderDataTable(
    '2021至2026年客观题与布鲁姆认知层级量化明细表',
    ['年份', '卷面架构', '客观分值', '纯主观占比', '低阶识记', '中阶分析', '高阶创造', '中高阶合计'],
    years.map((y) => [
      { text: String(y.year), value: y.year },
      y.arch,
      { text: `${y.objectiveScore} 分 (${y.objectivePct}%)`, value: y.objectiveScore },
      { text: `${(100 - y.objectivePct).toFixed(2)}%`, value: Number((100 - y.objectivePct).toFixed(2)) },
      { text: `${y.lowOrder} 分 (${y.lowPct}%)`, value: y.lowPct },
      { text: `${y.midOrder} 分 (${y.midPct}%)`, value: y.midPct },
      { text: `${y.highOrder} 分 (${y.highPct}%)`, value: y.highPct },
      { text: `${y.midHighPct}%`, value: y.midHighPct },
    ])
  );

  return `
    <figure class="ic-figure${compact ? ' ic-figure--compact' : ''}" data-ic-chart data-ic-kind="evolution" data-ic-items="${esc(JSON.stringify(itemsPayload))}">
      <div class="ic-head">
        <div class="ic-title-wrap">
          <span class="ic-num">图 1 · 认知层级与去选择题化</span>
          <h3 class="ic-title">${esc(captionOverride || '中高阶思维攀升至 84.2%，客观选择出清至仅 1 分')}</h3>
          <p class="ic-sub">柱顶数值为中高阶（分析+评价创造）合计占比；低阶识记六年降至 15.8%</p>
        </div>
        ${renderTabs([
          { id: 'bloom', label: '布鲁姆认知结构' },
          { id: 'objective', label: '客观选择出清' },
        ])}
      </div>
      <div class="ic-stage">
        <div class="ic-svg-wrap" data-ic-panel="bloom">${bloomSvg}</div>
        <div class="ic-svg-wrap" data-ic-panel="objective" hidden>${objSvg}</div>
        <div class="ic-tooltip" data-ic-tooltip role="status" aria-live="polite"></div>
      </div>
      <div class="ic-legend" data-ic-legend="bloom">
        <span class="ic-leg-item"><span class="ic-leg-dot" style="background:var(--accent);"></span>2026 高阶极值（55.8%）</span>
        <span class="ic-leg-item"><span class="ic-leg-dot" style="background:var(--ink); opacity:0.84;"></span>高阶：思辨评价与书面创造</span>
        <span class="ic-leg-item"><span class="ic-leg-dot" style="background:var(--indigo); opacity:0.86;"></span>中阶：情境应用与显微分析</span>
        <span class="ic-leg-item"><span class="ic-leg-dot" style="background:var(--bg-muted); border:1px solid var(--rule-strong);"></span>低阶：识记与基础理解</span>
      </div>
      ${renderFoot({ source: '数据来源：2021—2026 山西中考语文扫描原卷 99 题编码', compact, inDeck, tableId: `${uid}-tbl` })}
      <div id="${uid}-tbl">${tableHtml}</div>
    </figure>
  `;
}

/* ============================================================================
   图 2：五道硬字数写作占 70 分，2024 腾出 5 分直拨大作文 (structure / writing)
   ============================================================================ */
function renderStructure({ compact = false, inDeck = false, captionOverride = '' }) {
  const years = stats.yearly;
  const tasks = stats.writingBreakdown2026;
  const uid = `ic-str-${Math.random().toString(36).slice(2, 7)}`;

  const segDefs = [
    { key: 'classical', label: '古典诗文与书法', cls: 'c-slate' },
    { key: 'usageBooks', label: '语用与名著', cls: 'c-jade' },
    { key: 'literature', label: '现代文学阅读', cls: 'c-indigo' },
    { key: 'reality', label: '议论与非连', cls: 'c-ochre' },
    { key: 'essay', label: '大作文（含书写）', cls: 'c-accent' },
  ];

  const itemsPayload = [
    ...tasks.map((t) => ({
      key: `task-${t.id}`,
      title: t.label,
      tag: `${t.score} 分 · ${t.pct}%`,
      metrics: [`字数红线：${t.minWords}`, t.isWriting ? '归属：五道硬字数写作（共 70 分）' : '归属：其余 11 道基础与精读小题'],
      desc: t.detail,
    })),
    ...years.map((y) => ({
      key: `yr-${y.year}`,
      title: `${y.year} 年卷面 120 分构成`,
      tag: y.arch,
      metrics: [
        `古典 ${y.segments.classical}分`,
        `语用名著 ${y.segments.usageBooks}分`,
        `文学 ${y.segments.literature}分`,
        `现实 ${y.segments.reality}分`,
        `大作文 ${y.segments.essay}分`,
      ],
      desc: `硬字数写作合计 ${y.writingScore} 分，最低成文字数 ${y.minWords} 字。`,
    })),
  ];

  // View 1: 2026 70分大读写 horizontal breakdown (760 x 272)
  const writingSvg = `
    <svg class="ic-svg" viewBox="0 0 760 272" role="img" aria-label="2026年山西中考语文五道硬字数写作合计70分占58.3%，其余11道基础与精读小题占50分">
      ${tasks
        .map((t, idx) => {
          const y = 16 + idx * 41 + (idx === 5 ? 10 : 0);
          const maxBarW = 350;
          const barW = Math.max(Math.round((t.score / 50) * maxBarW), 34);
          const cls = idx === 0 ? 'c-accent' : idx === 1 ? 'c-indigo' : idx === 2 ? 'c-ochre' : idx <= 4 ? 'c-jade' : 'c-muted';
          const sep = idx === 5
            ? `<line x1="12" y1="${y - 10}" x2="748" y2="${y - 10}" class="ic-divider" />`
            : '';
          return `
            ${sep}
            <g data-item="task-${t.id}" tabindex="0" role="button" aria-label="${t.label}：${t.score}分（${t.pct}%），${t.minWords}">
              <rect x="8" y="${y - 4}" width="744" height="36" class="ic-hit" />
              <text x="196" y="${y + 18}" text-anchor="end" class="${idx === 0 ? 'ic-lbl-strong' : 'ic-lbl'}">${esc(t.label.replace(/^Q[\d()]+\s*/, ''))}</text>
              <rect x="210" y="${y + 2}" width="${maxBarW}" height="24" rx="2" class="c-muted" opacity="0.28" />
              <rect x="210" y="${y + 2}" width="${barW}" height="24" rx="2" class="${cls}" opacity="${t.isWriting ? '0.92' : '0.88'}" />
              <text x="${210 + barW + 10}" y="${y + 18}" class="${idx === 0 ? 'ic-val-accent' : 'ic-val'}">${t.score} 分（${t.pct}%）</text>
              <text x="744" y="${y + 18}" text-anchor="end" class="ic-tick">${esc(t.minWords)}</text>
            </g>
          `;
        })
        .join('')}
    </svg>
  `;

  // View 2: 2021-2026 6-year structural stacked columns (760 x 272)
  const aBaseY = 226;
  const aScale = 166 / 120;
  const aStartX = 94;
  const aStep = 108;

  const archSvg = `
    <svg class="ic-svg" viewBox="0 0 760 272" role="img" aria-label="2021至2026年山西中考语文功能板块分值重组：2024年由2.0三板块17题改为3.0四板块16题，大作文由35分升至40分">
      ${[0, 40, 80, 120]
        .map((t) => {
          const ty = aBaseY - Math.round(t * aScale);
          return `
            <line x1="56" y1="${ty}" x2="736" y2="${ty}" class="${t === 0 ? 'ic-axis' : 'ic-grid'}" />
            <text x="48" y="${ty + 4}" text-anchor="end" class="ic-tick">${t}分</text>
          `;
        })
        .join('')}

      <line x1="398" y1="24" x2="398" y2="${aBaseY + 34}" class="ic-divider" />
      <text x="234" y="38" text-anchor="middle" class="ic-note" style="font-weight:700;">2.0 三板块时期（17 题）</text>
      <text x="564" y="38" text-anchor="middle" class="ic-lbl-strong" style="font-size:12.5px;">3.0 四板块定型（16 题 · 作文 +5 分）</text>

      ${years
        .map((y, i) => {
          const x = aStartX + i * aStep;
          const w = 54;
          let cursorY = aBaseY;
          const rects = segDefs
            .map((seg) => {
              const val = y.segments[seg.key];
              const h = Math.round(val * aScale);
              cursorY -= h;
              return `
                <rect x="${x}" y="${cursorY}" width="${w}" height="${h - 1}" rx="1.5" class="${seg.cls}" opacity="${seg.key === 'essay' ? '0.92' : '0.84'}" />
                ${h >= 16 ? `<text x="${x + w / 2}" y="${cursorY + h / 2 + 4}" text-anchor="middle" class="ic-on-bar">${val}</text>` : ''}
              `;
            })
            .join('');
          return `
            <g data-item="yr-${y.year}" tabindex="0" role="button" aria-label="${y.year}年（${y.arch}）：大作文${y.segments.essay}分，现实${y.segments.reality}分，古典${y.segments.classical}分">
              <rect x="${x - 16}" y="46" width="${w + 32}" height="214" class="ic-hit" />
              ${rects}
              <text x="${x + w / 2}" y="${aBaseY + 22}" text-anchor="middle" class="ic-yr">${y.year}</text>
            </g>
          `;
        })
        .join('')}
    </svg>
  `;

  const tableHtml = renderDataTable(
    '2026年山西中考语文五道硬字数写作与全卷分值拆解表',
    ['任务题号与模块', '分值', '全卷占比', '硬字数要求', '教研与评分要点'],
    tasks.map((t) => [
      t.label,
      { text: `${t.score} 分`, value: t.score },
      { text: `${t.pct}%`, value: t.pct },
      t.minWords,
      t.detail,
    ])
  );

  return `
    <figure class="ic-figure${compact ? ' ic-figure--compact' : ''}" data-ic-chart data-ic-kind="structure" data-ic-items="${esc(JSON.stringify(itemsPayload))}">
      <div class="ic-head">
        <div class="ic-title-wrap">
          <span class="ic-num">图 2 · 卷面重构与读写负荷</span>
          <h3 class="ic-title">${esc(captionOverride || '五道硬字数写作占 70 分（58.3%），实际手写约 1,350–1,600 字')}</h3>
          <p class="ic-sub">2024 年 3.0 架构压缩基础小题，腾出 5 分直拨大作文（35 分 → 40 分）</p>
        </div>
        ${renderTabs([
          { id: 'writing', label: '70 分大读写构成' },
          { id: 'arch', label: '六年分值重组' },
        ])}
      </div>
      <div class="ic-stage">
        <div class="ic-svg-wrap" data-ic-panel="writing">${writingSvg}</div>
        <div class="ic-svg-wrap" data-ic-panel="arch" hidden>${archSvg}</div>
        <div class="ic-tooltip" data-ic-tooltip role="status" aria-live="polite"></div>
      </div>
      <div class="ic-legend" data-ic-legend="arch" hidden>
        ${segDefs
          .map((s) => `<span class="ic-leg-item"><span class="ic-leg-dot" style="background:var(--${s.cls.slice(2)});"></span>${s.label}</span>`)
          .join('')}
      </div>
      ${renderFoot({ source: '数据来源：2021—2026 山西中考语文卷面分值与字数要求实录', compact, inDeck, tableId: `${uid}-tbl` })}
      <div id="${uid}-tbl">${tableHtml}</div>
    </figure>
  `;
}

/* ============================================================================
   图 3：总分瘦身至 720 分，120 分语文跃升至总分 1/6 (policy)
   ============================================================================ */
function renderPolicy({ compact = false, inDeck = false, captionOverride = '' }) {
  const policy = stats.policy;
  const uid = `ic-pol-${Math.random().toString(36).slice(2, 7)}`;

  const baseY = 204;
  const chartH = 152;
  const mapScoreY = (val) => Math.round(baseY - (val / 1000) * chartH);
  const mapWeightY = (pct) => Math.round(baseY - (pct / 20) * chartH);
  const groupXs = [164, 380, 596];

  const weightPts = policy.map((p, i) => `${groupXs[i] + 34},${mapWeightY(p.weight)}`).join(' ');

  const itemsPayload = policy.map((p, i) => ({
    key: `pol-${i}`,
    title: `${p.cohort} · ${p.stage}`,
    tag: `总分 ${p.total} 分 · 语文占 ${p.weight.toFixed(2)}%`,
    metrics: [`计分项：${p.countItems} 项`, `历史考试：${p.historyMode}`, `同分规则：${p.tieBreaker}`],
    desc: p.items,
  }));

  const svg = `
    <svg class="ic-svg" viewBox="0 0 760 250" role="img" aria-label="2025至2027年山西中考总分由850分瘦身至720分，语文120分权重由14.12%升至16.67%">
      <text x="58" y="24" class="ic-note">左轴：中考计分总分（分）</text>
      <text x="702" y="24" text-anchor="end" class="ic-lbl-strong" style="font-size:12px;">右轴：语文 120 分占总分权重（%）</text>

      ${[0, 250, 500, 750, 1000]
        .map((v, idx) => {
          const ty = mapScoreY(v);
          return `
            <line x1="58" y1="${ty}" x2="702" y2="${ty}" class="${v === 0 ? 'ic-axis' : 'ic-grid'}" />
            <text x="50" y="${ty + 4}" text-anchor="end" class="ic-tick">${v}</text>
            <text x="710" y="${ty + 4}" text-anchor="start" class="ic-tick">${idx * 5}%</text>
          `;
        })
        .join('')}

      ${policy
        .map((p, i) => {
          const cx = groupXs[i];
          const scoreY = mapScoreY(p.total);
          const scoreH = baseY - scoreY;
          const wtY = mapWeightY(p.weight);
          const wtH = baseY - wtY;
          const is2027 = i === 2;
          return `
            <g data-item="pol-${i}" tabindex="0" role="button" aria-label="${p.cohort}（${p.stage}）：总分${p.total}分，语文占${p.weight.toFixed(2)}%">
              <rect x="${cx - 76}" y="38" width="152" height="202" class="ic-hit" />
              <rect x="${cx - 62}" y="${scoreY}" width="56" height="${scoreH}" rx="2" class="${is2027 ? 'c-indigo' : 'c-slate'}" opacity="${is2027 ? '0.92' : '0.62'}" />
              <text x="${cx - 34}" y="${scoreY + 22}" text-anchor="middle" class="ic-on-bar">${p.total}分</text>
              <rect x="${cx + 6}" y="${wtY}" width="56" height="${wtH}" rx="2" class="${is2027 ? 'c-accent' : 'c-ochre'}" opacity="${is2027 ? '0.94' : '0.76'}" />
              <text x="${cx + 34}" y="${wtY - 12}" text-anchor="middle" class="${is2027 ? 'ic-val-accent' : 'ic-val'}">${p.weight.toFixed(2)}%</text>
              <text x="${cx}" y="${baseY + 22}" text-anchor="middle" class="${is2027 ? 'ic-lbl-strong' : 'ic-yr'}">${esc(p.cohort)}</text>
              <text x="${cx}" y="${baseY + 39}" text-anchor="middle" class="ic-note">${esc(p.stage)}</text>
            </g>
          `;
        })
        .join('')}

      <polyline points="${weightPts}" class="s-accent" stroke-width="2.4" stroke-linecap="round" pointer-events="none" />
      ${policy
        .map((p, i) => {
          const px = groupXs[i] + 34;
          const py = mapWeightY(p.weight);
          return `<circle cx="${px}" cy="${py}" r="${i === 2 ? 5.5 : 4}" class="c-accent" stroke="var(--bg)" stroke-width="2" pointer-events="none" />`;
        })
        .join('')}
    </svg>
  `;

  const tableHtml = renderDataTable(
    '2025至2027年山西中考总分政策与语文权重对比表',
    ['届次', '政策阶段', '中考总分', '语文分值', '语文占比', '计分项', '核心变动说明'],
    policy.map((p) => [
      p.cohort,
      p.stage,
      { text: `${p.total} 分`, value: p.total },
      { text: `${p.chinese} 分`, value: p.chinese },
      { text: `${p.weight.toFixed(2)}%`, value: p.weight },
      { text: `${p.countItems} 项`, value: p.countItems },
      p.items,
    ])
  );

  return `
    <figure class="ic-figure${compact ? ' ic-figure--compact' : ''}" data-ic-chart data-ic-kind="policy" data-ic-items="${esc(JSON.stringify(itemsPayload))}">
      <div class="ic-head">
        <div class="ic-title-wrap">
          <span class="ic-num">图 3 · 2027 中考计分新制</span>
          <h3 class="ic-title">${esc(captionOverride || '总分瘦身 130 分，120 分语文权重跃升至总分 1/6')}</h3>
          <p class="ic-sub">2027 届起语文占比净升 +2.55%，叠加历史开卷撬动 270 分与太原等同分第一顺位先比语文</p>
        </div>
      </div>
      <div class="ic-stage">
        <div class="ic-svg-wrap">${svg}</div>
        <div class="ic-tooltip" data-ic-tooltip role="status" aria-live="polite"></div>
      </div>
      <div class="ic-legend">
        <span class="ic-leg-item"><span class="ic-leg-dot" style="background:var(--indigo);"></span>中考计分总分（850 → 720 分）</span>
        <span class="ic-leg-item"><span class="ic-leg-dot" style="background:var(--accent);"></span>语文 120 分占总分权重（14.12% → 16.67%）</span>
      </div>
      <div class="ic-sim-bar">
        <div class="ic-sim-ctrl">
          <label for="${uid}-sim">语文分差试算：</label>
          <input id="${uid}-sim" type="range" min="2" max="20" step="1" value="8" data-policy-sim />
          <span class="tabular" data-policy-gap style="font-weight:700; color:var(--accent);">+8 分</span>
        </div>
        <div class="ic-sim-out" data-policy-out>
          <span>850 分旧制拉动 <strong>+0.94%</strong></span>
          <span>720 分新制拉动 <strong>+1.11%</strong></span>
          <span>折合旧制 <strong>+9.4 分</strong> 含金量（+18.1% 杠杆）</span>
        </div>
      </div>
      ${renderFoot({ source: '数据来源：山西省教育厅初中学业水平考试计分改革方案', compact, inDeck, tableId: `${uid}-tbl` })}
      <div id="${uid}-tbl">${tableHtml}</div>
    </figure>
  `;
}

/* ============================================================================
   图 4：七下 16 空居首，七八年级撑起 63.3% 默写江山 (dictation)
   ============================================================================ */
function renderDictation({ compact = false, inDeck = false, captionOverride = '' }) {
  const grades = stats.dictationByGrade;
  const top12 = stats.topDictation12;
  const uid = `ic-dic-${Math.random().toString(36).slice(2, 7)}`;

  const itemsPayload = [
    ...grades.map((g) => ({
      key: `gr-${g.short}`,
      title: `${g.grade} · 累计 ${g.count} 空`,
      tag: `占全卷默写 ${g.pct}%`,
      metrics: [`累计考查：${g.count} / 60 空`],
      desc: g.note,
    })),
    ...top12.map((p, idx) => ({
      key: `top-${idx}`,
      title: `${p.title}（${p.grade}）`,
      tag: `${p.times} 考 · ${p.blanks} 空`,
      metrics: [`入卷年份：${p.years}`, `所属学段：${p.grade}`],
      desc: p.alert,
    })),
  ];

  // View 1: Grade distribution horizontal bars (760 x 264)
  const gradeSvg = `
    <svg class="ic-svg" viewBox="0 0 760 264" role="img" aria-label="2021至2026年60空古诗文默写学段分布：七年级下册16空占26.7%居首，七八年级合计占63.3%">
      ${grades
        .map((g, i) => {
          const y = 12 + i * 35;
          const maxW = 370;
          const barW = Math.max(Math.round((g.count / 16) * maxW), 28);
          const cls = i === 0 ? 'c-accent' : g.short === '全开放' ? 'c-ochre' : i <= 2 ? 'c-indigo' : 'c-slate';
          return `
            <g data-item="gr-${g.short}" tabindex="0" role="button" aria-label="${g.grade}：${g.count}空（${g.pct}%），${g.note}">
              <rect x="6" y="${y - 3}" width="748" height="32" class="ic-hit" />
              <text x="108" y="${y + 17}" text-anchor="end" class="${i === 0 ? 'ic-lbl-strong' : 'ic-lbl'}">${esc(g.grade)}</text>
              <rect x="122" y="${y + 3}" width="${maxW}" height="20" rx="2" class="c-muted" opacity="0.28" />
              <rect x="122" y="${y + 3}" width="${barW}" height="20" rx="2" class="${cls}" opacity="${i === 0 ? '0.94' : '0.84'}" />
              <text x="${122 + barW + 10}" y="${y + 17}" class="${i === 0 ? 'ic-val-accent' : 'ic-val'}">${g.count} 空 · ${g.pct}%</text>
              <text x="748" y="${y + 17}" text-anchor="end" class="ic-note" style="font-size:11.5px;">${esc(
                i === 0 ? '六册第一大户' : i === 1 ? '唐诗与山水游记' : i === 2 ? '边塞豪放高频' : i === 3 ? '岳阳楼记 4 考 5 空' : i === 4 ? '观沧海三连霸' : i === 5 ? '茅屋 25/26 连考' : '2026 首创不限篇目'
              )}</text>
            </g>
          `;
        })
        .join('')}
    </svg>
  `;

  // View 2: Top 12 high-frequency poems (760 x 328)
  const top12Svg = `
    <svg class="ic-svg" viewBox="0 0 760 328" role="img" aria-label="六年古诗文默写高频复现Top12篇目榜：岳阳楼记4次5空居首，观沧海、白雪歌并列4空">
      ${top12
        .map((p, idx) => {
          const y = 8 + idx * 26.5;
          const maxW = 240;
          const barW = Math.round((p.blanks / 5) * maxW);
          const isTop = idx < 4;
          return `
            <g data-item="top-${idx}" tabindex="0" role="button" aria-label="${p.title}（${p.grade}）：${p.times}考${p.blanks}空，年份${p.years}">
              <rect x="6" y="${y - 2}" width="748" height="24" class="ic-hit" />
              <text x="198" y="${y + 14}" text-anchor="end" class="${isTop ? 'ic-lbl-strong' : 'ic-lbl'}" style="font-size:12.5px;">${esc(p.title)}</text>
              <rect x="210" y="${y + 3}" width="${maxW}" height="15" rx="2" class="c-muted" opacity="0.28" />
              <rect x="210" y="${y + 3}" width="${barW}" height="15" rx="2" class="${isTop ? 'c-accent' : 'c-indigo'}" opacity="${isTop ? '0.92' : '0.8'}" />
              <text x="${210 + barW + 10}" y="${y + 14.5}" class="${isTop ? 'ic-val-accent' : 'ic-val'}" style="font-size:12px;">${p.times} 考 / ${p.blanks} 空</text>
              <text x="748" y="${y + 14.5}" text-anchor="end" class="ic-tick">${esc(p.grade)} · ${esc(p.years)}</text>
            </g>
          `;
        })
        .join('')}
    </svg>
  `;

  const tableHtml = renderDataTable(
    '六年古诗文默写高频 Top 12 篇目统计表',
    ['排名', '篇目', '所属学段', '入卷次数', '累计空数', '年份记录', '2027 教研提示'],
    top12.map((p, idx) => [
      { text: String(idx + 1).padStart(2, '0'), value: idx + 1 },
      p.title,
      p.grade,
      { text: `${p.times} 次`, value: p.times },
      { text: `${p.blanks} 空`, value: p.blanks },
      p.years,
      p.alert,
    ])
  );

  return `
    <figure class="ic-figure${compact ? ' ic-figure--compact' : ''}" data-ic-chart data-ic-kind="dictation" data-ic-items="${esc(JSON.stringify(itemsPayload))}">
      <div class="ic-head">
        <div class="ic-title-wrap">
          <span class="ic-num">图 4 · 60 空默写大数据</span>
          <h3 class="ic-title">${esc(captionOverride || '七下 16 空登顶，七、八年级合计占 63.3% 默写江山')}</h3>
          <p class="ic-sub">打破“初三突击背九年级”误区；切换页签可查六年高频复现 Top 12 篇目</p>
        </div>
        ${renderTabs([
          { id: 'grades', label: '六册学段分布' },
          { id: 'top12', label: '高频 Top 12 榜' },
        ])}
      </div>
      <div class="ic-stage">
        <div class="ic-svg-wrap" data-ic-panel="grades">${gradeSvg}</div>
        <div class="ic-svg-wrap" data-ic-panel="top12" hidden>${top12Svg}</div>
        <div class="ic-tooltip" data-ic-tooltip role="status" aria-live="polite"></div>
      </div>
      ${renderFoot({ source: '数据来源：2021—2026 山西中考第 1 题全量 60 空统计', compact, inDeck, tableId: `${uid}-tbl` })}
      <div id="${uid}-tbl">${tableHtml}</div>
    </figure>
  `;
}

/* ============================================================================
   图 5：全国七省市三维定位——去选择最彻底，写作负荷最重 (national)
   彻底重构坐标比例与圆点半径，保证上海/广东、江苏/北京、山西/象限标题零碰撞
   ============================================================================ */
function renderNational({ compact = false, inDeck = false, captionOverride = '' }) {
  const provinces = stats.nationalBenchmark;
  const uid = `ic-nat-${Math.random().toString(36).slice(2, 7)}`;

  const xMin = 0, xMax = 14, xLeft = 72, xRight = 738;
  const yMin = 39, yMax = 63, yBottom = 286, yTop = 34;

  const mapX = (objPct) => Math.round(xLeft + ((objPct - xMin) / (xMax - xMin)) * (xRight - xLeft));
  const mapY = (wrPct) => Math.round(yBottom - ((wrPct - yMin) / (yMax - yMin)) * (yBottom - yTop));
  const mapR = (dur) => (dur >= 150 ? 15.5 : dur >= 120 ? 11.5 : 8.5);

  // 经精确像素几何验算的非重叠标签偏置
  const labelPos = {
    shanxi: { dx: 24, dy: 5, anchor: 'start', text: '山西 · 150分钟' },
    zhejiang: { dx: -18, dy: 4, anchor: 'end', text: '浙江 · 120分钟' },
    jiangsu: { dx: 22, dy: -4, anchor: 'start', text: '江苏 · 150分钟' },
    beijing: { dx: 0, dy: 31, anchor: 'middle', text: '北京 · 150分钟' },
    henan: { dx: 0, dy: -20, anchor: 'middle', text: '河南 · 120分钟' },
    guangdong: { dx: 18, dy: -2, anchor: 'start', text: '广东 · 120分钟' },
    shanghai: { dx: -14, dy: 21, anchor: 'end', text: '上海 · 100分钟' },
  };

  const colorMap = {
    shanxi: 'c-accent',
    zhejiang: 'c-indigo',
    jiangsu: 'c-jade',
    beijing: 'c-slate',
    henan: 'c-slate',
    shanghai: 'c-ochre',
    guangdong: 'c-indigo',
  };

  const itemsPayload = provinces.map((p) => ({
    key: p.id,
    title: p.name,
    tag: `${p.quadrant} · ${p.duration} 分钟`,
    metrics: [
      `满分：${p.fullScore}`,
      `客观估算：${p.objectiveRange}`,
      `广义写作：${p.writingRange}`,
      `大作文：${p.essayScore}`,
    ],
    desc: `${p.tag}。${p.detail}`,
    cx: mapX(p.objectivePct),
    cy: mapY(p.writingPct),
  }));

  const sx = provinces[0];
  const sxX = mapX(sx.objectivePct);
  const sxY = mapY(sx.writingPct);

  const bubbleSvg = `
    <svg class="ic-svg" viewBox="0 0 780 340" role="img" aria-label="全国七大标杆省市中考语文纯主观度、广义写作权重与考试时长三维定位图，山西位于0.83%客观题与58.3%广义写作的左上独孤象限">
      ${[0, 2, 4, 6, 8, 10, 12, 14]
        .map((v) => {
          const x = mapX(v);
          return `
            <line x1="${x}" y1="${yTop}" x2="${x}" y2="${yBottom}" class="ic-grid" />
            <text x="${x}" y="${yBottom + 20}" text-anchor="middle" class="ic-tick">${v}%</text>
          `;
        })
        .join('')}

      ${[40, 45, 50, 55, 60]
        .map((v) => {
          const y = mapY(v);
          return `
            <line x1="${xLeft}" y1="${y}" x2="${xRight}" y2="${y}" class="${v === 40 ? 'ic-axis' : 'ic-grid'}" />
            <text x="${xLeft - 10}" y="${y + 4}" text-anchor="end" class="ic-tick">${v}%</text>
          `;
        })
        .join('')}

      <!-- 独孤象限虚线区：标签稳妥置于框内底部，与山西圆点零碰撞 -->
      <rect x="${mapX(0.15)}" y="${mapY(61.8)}" width="${mapX(4.85) - mapX(0.15)}" height="${mapY(53.2) - mapY(61.8)}" rx="4" class="ic-quad-bg" />
      <text x="${mapX(0.45)}" y="${mapY(54.2)}" class="ic-lbl-strong" style="font-size:11.5px;">全国独孤象限：极低客观选择 × 极高读写输出</text>

      <!-- 动态准星线 -->
      <g data-crosshair pointer-events="none" opacity="0.55">
        <line data-ch-x x1="${sxX}" y1="${sxY}" x2="${sxX}" y2="${yBottom}" class="s-accent" stroke-width="1.2" stroke-dasharray="3 3" />
        <line data-ch-y x1="${xLeft}" y1="${sxY}" x2="${sxX}" y2="${sxY}" class="s-accent" stroke-width="1.2" stroke-dasharray="3 3" />
      </g>

      <text x="${(xLeft + xRight) / 2}" y="330" text-anchor="middle" class="ic-lbl" style="font-size:12.5px;">客观选择题占全卷分值估算比例（%）← 越靠左越“纯主观化”</text>
      <text x="18" y="${(yTop + yBottom) / 2}" text-anchor="middle" class="ic-lbl" style="font-size:12.5px;" transform="rotate(-90 18 ${(yTop + yBottom) / 2})">广义大作文 + 微写作权重（%）↑</text>

      ${provinces
        .map((p) => {
          const cx = mapX(p.objectivePct);
          const cy = mapY(p.writingPct);
          const r = mapR(p.duration);
          const lp = labelPos[p.id];
          const cls = colorMap[p.id] || 'c-indigo';
          const isSX = p.id === 'shanxi';
          return `
            <g data-item="${p.id}" tabindex="0" role="button" aria-label="${p.name}：客观题估算${p.objectiveRange}，广义写作${p.writingRange}，时长${p.duration}分钟">
              <circle cx="${cx}" cy="${cy}" r="${r + 8}" class="ic-hit" />
              ${isSX ? `<circle cx="${cx}" cy="${cy}" r="${r + 7}" fill="var(--accent-soft)" stroke="var(--accent-border)" stroke-width="1.2" />` : ''}
              <circle cx="${cx}" cy="${cy}" r="${r}" class="${cls}" opacity="${isSX ? '0.94' : '0.86'}" stroke="var(--bg)" stroke-width="2" />
              <text x="${cx + lp.dx}" y="${cy + lp.dy}" text-anchor="${lp.anchor}" class="${isSX ? 'ic-lbl-strong' : 'ic-lbl'}" style="font-size:${isSX ? '13.5' : '12'}px;">${esc(lp.text)}</text>
            </g>
          `;
        })
        .join('')}
    </svg>
  `;

  // View 2: Horizontal double-bar comparison (780 x 272)
  const compareSvg = `
    <svg class="ic-svg" viewBox="0 0 780 272" role="img" aria-label="全国七大标杆省市纯主观化占比与广义写作权重双指标横评">
      <text x="130" y="22" class="ic-note" style="font-weight:600;">纯主观化程度（100% − 客观占比）</text>
      <text x="466" y="22" class="ic-note" style="font-weight:600;">广义写作权重（大作文 + 微写作）</text>

      ${provinces
        .map((p, idx) => {
          const y = 38 + idx * 33;
          const subjPct = Number((100 - p.objectivePct).toFixed(2));
          const subjW = Math.round(((subjPct - 82) / 18) * 235);
          const wrW = Math.round((p.writingPct / 64) * 225);
          const isSX = p.id === 'shanxi';
          return `
            <g data-item="${p.id}" tabindex="0" role="button" aria-label="${p.name}：纯主观${subjPct}%，广义写作${p.writingPct}%">
              <rect x="6" y="${y - 4}" width="768" height="29" class="ic-hit" />
              <text x="118" y="${y + 15}" text-anchor="end" class="${isSX ? 'ic-lbl-strong' : 'ic-lbl'}">${esc(p.short)} (${p.duration}m)</text>
              <rect x="130" y="${y + 3}" width="235" height="16" rx="2" class="c-muted" opacity="0.28" />
              <rect x="130" y="${y + 3}" width="${subjW}" height="16" rx="2" class="${isSX ? 'c-accent' : 'c-indigo'}" opacity="${isSX ? '0.94' : '0.8'}" />
              <text x="${130 + subjW + 8}" y="${y + 15}" class="${isSX ? 'ic-val-accent' : 'ic-val'}" style="font-size:12px;">${subjPct}%</text>

              <rect x="466" y="${y + 3}" width="225" height="16" rx="2" class="c-muted" opacity="0.28" />
              <rect x="466" y="${y + 3}" width="${wrW}" height="16" rx="2" class="${isSX ? 'c-accent' : 'c-jade'}" opacity="${isSX ? '0.94' : '0.82'}" />
              <text x="${466 + wrW + 8}" y="${y + 15}" class="${isSX ? 'ic-val-accent' : 'ic-val'}" style="font-size:12px;">${p.writingPct}%</text>
            </g>
          `;
        })
        .join('')}
    </svg>
  `;

  const tableHtml = renderDataTable(
    '全国七大标杆省市中考语文多维特征对标表',
    ['省市 / 地区', '语文满分', '考试时长', '客观题估算', '大作文分值', '广义写作权重', '核心命题标签'],
    provinces.map((p) => [
      p.name,
      p.fullScore,
      { text: `${p.duration} 分钟`, value: p.duration },
      { text: p.objectiveRange, value: p.objectivePct },
      p.essayScore,
      { text: p.writingRange, value: p.writingPct },
      p.tag,
    ])
  );

  return `
    <figure class="ic-figure${compact ? ' ic-figure--compact' : ''}" data-ic-chart data-ic-kind="national" data-ic-items="${esc(JSON.stringify(itemsPayload))}">
      <div class="ic-head">
        <div class="ic-title-wrap">
          <span class="ic-num">图 5 · 全国七省市坐标对标</span>
          <h3 class="ic-title">${esc(captionOverride || '山西位于「极低客观选择 × 极高写作负荷」全国独孤象限')}</h3>
          <p class="ic-sub">圆点大小对应考试时长（大 150 分钟 · 中 120 分钟 · 小 100 分钟），下限友好而高分上限极硬</p>
        </div>
        ${renderTabs([
          { id: 'bubble', label: '三维坐标定位' },
          { id: 'compare', label: '双指标横评' },
        ])}
      </div>
      <div class="ic-stage">
        <div class="ic-svg-wrap" data-ic-panel="bubble">${bubbleSvg}</div>
        <div class="ic-svg-wrap" data-ic-panel="compare" hidden>${compareSvg}</div>
        <div class="ic-tooltip" data-ic-tooltip role="status" aria-live="polite"></div>
      </div>
      ${renderFoot({ source: '数据来源：2024—2026 全国七省市中考语文真卷特征交叉统计', compact, inDeck, tableId: `${uid}-tbl` })}
      <div id="${uid}-tbl">${tableHtml}</div>
    </figure>
  `;
}

/* ============================================================================
   图 6：新版统编初中语文七上至九下修订强度与能力阶梯 (textbooks)
   ============================================================================ */
function renderTextbooksMap({ compact = false, inDeck = false, captionOverride = '' }) {
  const vols = textbooks.volumes;
  const uid = `ic-tb-${Math.random().toString(36).slice(2, 7)}`;

  const itemsPayload = vols.map((v) => ({
    key: v.id,
    title: `${v.name}（${v.stage}）`,
    tag: v.launch,
    metrics: [
      `体例：${v.structure}`,
      `导读：${v.books.guided}`,
      `自主：${v.books.independent}`,
    ],
    desc: `山西中考衔接：${v.shanxiLink}`,
  }));

  const stepColors = ['c-jade', 'c-jade', 'c-indigo', 'c-indigo', 'c-accent', 'c-ochre'];
  const heights = [58, 76, 98, 114, 138, 126];
  const baseY = 222;

  const svg = `
    <svg class="ic-svg" viewBox="0 0 780 264" role="img" aria-label="2024至2026修订版部编初中语文七上至九下六册能力阶梯与修订强度交互图">
      <line x1="36" y1="30" x2="262" y2="30" stroke="var(--jade)" stroke-width="2" />
      <text x="149" y="20" text-anchor="middle" class="ic-lbl" style="fill:var(--jade); font-weight:700;">一 · 七年级筑基</text>

      <line x1="278" y1="30" x2="504" y2="30" stroke="var(--indigo)" stroke-width="2" />
      <text x="391" y="20" text-anchor="middle" class="ic-lbl" style="fill:var(--indigo); font-weight:700;">二 · 八年级文体分水岭</text>

      <line x1="520" y1="30" x2="746" y2="30" stroke="var(--accent)" stroke-width="2" />
      <text x="633" y="20" text-anchor="middle" class="ic-lbl-strong">三 · 九年级思辨收官</text>

      <line x1="36" y1="${baseY}" x2="746" y2="${baseY}" class="ic-axis" />

      ${vols
        .map((v, i) => {
          const x = 58 + i * 120;
          const w = 72;
          const h = heights[i];
          const barY = baseY - h;
          const newCount = v.writing.filter((wStr) => wStr.includes('新增') || wStr.includes('升级')).length;
          const isG9a = v.id === 'g9a';
          return `
            <g data-item="${v.id}" data-vol-jump="${v.id}" tabindex="0" role="button" aria-label="${v.name}：${v.stage}，${v.launch}">
              <rect x="${x - 16}" y="42" width="${w + 32}" height="214" class="ic-hit" />
              <rect x="${x}" y="${barY}" width="${w}" height="${h}" rx="2.5" class="${stepColors[i]}" opacity="${isG9a ? '0.94' : '0.84'}" />
              <text x="${x + w / 2}" y="${barY + 24}" text-anchor="middle" class="ic-on-bar" style="font-size:13.5px;">${esc(v.code)}</text>
              <text x="${x + w / 2}" y="${barY + 42}" text-anchor="middle" class="ic-on-bar" style="font-size:10px; opacity:0.9;">${newCount > 0 ? `写作 +${newCount} 项` : '稳盘巩固'}</text>
              <text x="${x + w / 2}" y="${barY - 10}" text-anchor="middle" class="${isG9a ? 'ic-val-accent' : 'ic-note'}" style="font-weight:700;">${esc(v.stage.split(' · ')[1] || v.stage)}</text>
              <text x="${x + w / 2}" y="${baseY + 20}" text-anchor="middle" class="ic-yr" style="font-size:11.5px;">${esc(v.launch.replace('已启用', '').replace('正在使用', '在用').replace('拟', ''))}</text>
              <text x="${x + w / 2}" y="${baseY + 36}" text-anchor="middle" class="ic-tick" style="font-size:10px;">${esc(v.books.guided.split('（')[0])}</text>
            </g>
          `;
        })
        .join('')}
    </svg>
  `;

  const tableHtml = renderDataTable(
    '修订版部编初中语文六册结构与整本书对照表',
    ['册次', '启用时间', '阶段定位', '活动·探究', '整本书「1+1」', '山西中考衔接'],
    vols.map((v) => [
      v.name,
      v.launch,
      v.stage,
      v.activity,
      `${v.books.guided} / ${v.books.independent}`,
      v.shanxiLink,
    ])
  );

  return `
    <figure class="ic-figure${compact ? ' ic-figure--compact' : ''}" data-ic-chart data-ic-kind="textbooks" data-ic-items="${esc(JSON.stringify(itemsPayload))}">
      <div class="ic-head">
        <div class="ic-title-wrap">
          <span class="ic-num">六册修订阶梯</span>
          <h3 class="ic-title">${esc(captionOverride || '七上至九下修订强度与三年能力进阶图谱')}</h3>
          <p class="ic-sub">点击任意册次柱可直接定位至下方对应册次详解</p>
        </div>
      </div>
      <div class="ic-stage">
        <div class="ic-svg-wrap">${svg}</div>
        <div class="ic-tooltip" data-ic-tooltip role="status" aria-live="polite"></div>
      </div>
      ${renderFoot({ source: '数据来源：2024—2026 修订版部编人教版初中语文六册教材逐册对勘', compact, inDeck, tableId: `${uid}-tbl` })}
      <div id="${uid}-tbl">${tableHtml}</div>
    </figure>
  `;
}

/**
 * @param {'evolution'|'structure'|'writing'|'policy'|'dictation'|'national'|'textbooks'} kind
 * @param {{ compact?: boolean; inDeck?: boolean; captionOverride?: string }} [options]
 */
export function renderInteractiveChartHtml(kind, options = {}) {
  switch (kind) {
    case 'evolution':
      return renderEvolution(options);
    case 'structure':
    case 'writing':
      return renderStructure(options);
    case 'policy':
      return renderPolicy(options);
    case 'dictation':
      return renderDictation(options);
    case 'national':
      return renderNational(options);
    case 'textbooks':
      return renderTextbooksMap(options);
    default:
      return '';
  }
}

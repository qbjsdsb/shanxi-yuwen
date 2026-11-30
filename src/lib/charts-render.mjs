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

function renderToolbar({ modes = [], compact = false, inDeck = false, tableId }) {
  const modeHtml =
    modes.length > 0
      ? `<div class="ic-seg" role="group" aria-label="视图切换">${modes
          .map(
            (m, i) =>
              `<button type="button" class="ic-seg-btn${i === 0 ? ' is-active' : ''}" data-ic-mode="${esc(m.id)}" aria-pressed="${i === 0 ? 'true' : 'false'}">${esc(m.label)}</button>`
          )
          .join('')}</div>`
      : '';

  if (compact) {
    return `<div class="ic-controls">${modeHtml}</div>`;
  }

  return `
    <div class="ic-controls">
      ${modeHtml}
      <button type="button" class="ic-icon-btn" data-ic-toggle-table aria-expanded="false" aria-controls="${esc(tableId)}">数据表</button>
      <button type="button" class="ic-icon-btn" data-ic-export-svg title="下载当前矢量图（SVG）">导出 SVG</button>
      ${inDeck ? '' : `<button type="button" class="ic-icon-btn" data-ic-zoom title="在大图窗口交互浏览">精览</button>`}
    </div>
  `;
}

/* ============================================================================
   图 1：2021—2026 去选择题化与布鲁姆高阶思维双轨演进 (evolution)
   ============================================================================ */
function renderEvolution({ compact = false, inDeck = false, captionOverride = '' }) {
  const years = stats.yearly;
  const uid = `ic-evo-${Math.random().toString(36).slice(2, 7)}`;

  // Panel A: Objective score drop (x: 42..378, baseY: 224, maxH: 136 for 8 pts)
  const aBaseY = 224;
  const aMaxH = 134;
  const aStartX = 48;
  const aStep = 56;

  const objLinePts = years
    .map((y, i) => {
      const h = Math.max(Math.round((y.objectiveScore / 8) * aMaxH), 12);
      return `${aStartX + i * aStep + 16},${aBaseY - h}`;
    })
    .join(' ');

  // Panel B: Bloom 3-tier 100% stacked bars (x: 458..808, baseY: 224, height: 146)
  const bBaseY = 224;
  const bTotalH = 144;
  const bStartX = 468;
  const bStep = 58;

  const defaultYr = years[years.length - 1];

  const itemsPayload = years.map((y) => ({
    key: String(y.year),
    title: `${y.year} 年山西中考语文`,
    tag: y.arch,
    metrics: [
      `客观择序：${y.objectiveScore} 分（${y.objectivePct}%）`,
      `纯主观：${(100 - y.objectivePct).toFixed(2)}%`,
      `低阶：${y.lowOrder}分 (${y.lowPct}%)`,
      `中阶：${y.midOrder}分 (${y.midPct}%)`,
      `高阶：${y.highOrder}分 (${y.highPct}%)`,
      `中高阶合计：${y.midHighPct}%`,
    ],
    desc: `${y.objectiveNote}；第 2 题：${y.q2}。`,
  }));

  const svg = `
    <svg class="ic-svg" viewBox="0 0 840 278" role="img" aria-label="2021至2026年山西省中考语文去选择题化与布鲁姆认知层级演进交互图">
      <!-- Panel A: 客观择序出清 -->
      <g data-panel="objective">
        <text x="16" y="22" class="ic-subtitle">A · 客观择序分值断崖出清（满分 120）</text>
        <text x="16" y="40" class="ic-note">2024 起传统四选一清零，2025–2026 纯主观达 99.17%</text>

        ${[0, 2, 4, 6, 8]
          .map((t) => {
            const ty = aBaseY - Math.round((t / 8) * aMaxH);
            return `
              <line x1="36" y1="${ty}" x2="394" y2="${ty}" class="${t === 0 ? 'ic-axis' : 'ic-grid'}" />
              <text x="30" y="${ty + 3.5}" text-anchor="end" class="ic-tick">${t}分</text>
            `;
          })
          .join('')}

        <!-- 2024 清零标注 -->
        <rect x="206" y="64" width="178" height="36" rx="5" class="ic-quad-bg" />
        <text x="295" y="79" text-anchor="middle" class="ic-lbl-strong" style="font-size:10.5px;">2024 起传统「四选一」清零</text>
        <text x="295" y="93" text-anchor="middle" class="ic-note" style="font-size:10px;">仅余 1 分字典义项择序</text>

        <polyline points="${objLinePts}" class="s-accent" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" opacity="0.88" />

        ${years
          .map((y, i) => {
            const h = Math.max(Math.round((y.objectiveScore / 8) * aMaxH), 12);
            const x = aStartX + i * aStep;
            const barY = aBaseY - h;
            const barCls = y.year >= 2025 ? 'c-accent' : y.year === 2024 ? 'c-indigo' : 'c-slate';
            const isDef = y.year === 2026;
            return `
              <g data-item="${y.year}" tabindex="0" role="button" aria-label="${y.year}年：客观分${y.objectiveScore}分（${y.objectivePct}%），中高阶思维${y.midHighPct}%" class="${isDef ? 'is-active' : ''}">
                <rect x="${x - 8}" y="58" width="48" height="190" class="ic-hit" />
                <rect x="${x}" y="${barY}" width="32" height="${h}" rx="3" class="${barCls}" opacity="${y.year >= 2024 ? '0.94' : '0.72'}" />
                <circle cx="${x + 16}" cy="${barY}" r="3.6" class="c-accent" stroke="var(--surface)" stroke-width="1.6" />
                <text x="${x + 16}" y="${barY - 9}" text-anchor="middle" class="${y.year >= 2025 ? 'ic-val-accent' : 'ic-val'}">${y.objectiveScore}分</text>
                <text x="${x + 16}" y="${aBaseY + 19}" text-anchor="middle" class="ic-yr">${y.year}</text>
                <text x="${x + 16}" y="${aBaseY + 34}" text-anchor="middle" class="ic-tick">${y.objectivePct}%</text>
              </g>
            `;
          })
          .join('')}
      </g>

      <line x1="418" y1="16" x2="418" y2="262" class="ic-divider" data-panel="divider" />

      <!-- Panel B: 布鲁姆认知三层堆叠 -->
      <g data-panel="bloom">
        <text x="442" y="22" class="ic-subtitle">B · 布鲁姆认知三层结构（中高阶 75.0% → 84.2%）</text>
        <text x="442" y="40" class="ic-note">死记硬背直得分六年降至 15.8%，高阶评价创造稳超 55%</text>

        ${[0, 25, 50, 75, 100]
          .map((t) => {
            const ty = bBaseY - Math.round((t / 100) * bTotalH);
            return `
              <line x1="454" y1="${ty}" x2="824" y2="${ty}" class="${t === 0 ? 'ic-axis' : 'ic-grid'}" />
              <text x="448" y="${ty + 3.5}" text-anchor="end" class="ic-tick">${t}%</text>
            `;
          })
          .join('')}

        ${years
          .map((y, i) => {
            const x = bStartX + i * bStep;
            const lowH = Math.round((y.lowPct / 100) * bTotalH);
            const midH = Math.round((y.midPct / 100) * bTotalH);
            const highH = bTotalH - lowH - midH;

            const lowY = bBaseY - lowH;
            const midY = lowY - midH;
            const highY = midY - highH;
            const isDef = y.year === 2026;
            return `
              <g data-item="${y.year}" tabindex="0" role="button" aria-label="${y.year}年布鲁姆认知：低阶${y.lowPct}%，中阶${y.midPct}%，高阶${y.highPct}%，中高阶合计${y.midHighPct}%" class="${isDef ? 'is-active' : ''}">
                <rect x="${x - 8}" y="58" width="52" height="190" class="ic-hit" />
                <rect x="${x}" y="${lowY}" width="36" height="${lowH}" class="c-muted" />
                <rect x="${x}" y="${midY}" width="36" height="${midH}" class="c-indigo" opacity="0.86" />
                <rect x="${x}" y="${highY}" width="36" height="${highH}" rx="3" class="${isDef ? 'c-accent' : 'c-ink'}" opacity="${isDef ? '0.94' : '0.84'}" />

                <text x="${x + 18}" y="${lowY + lowH / 2 + 4}" text-anchor="middle" class="ic-on-muted" style="font-size:9.5px;">${y.lowPct}%</text>
                <text x="${x + 18}" y="${midY + midH / 2 + 4}" text-anchor="middle" class="ic-on-bar" style="font-size:9.5px;">${y.midPct}%</text>
                <text x="${x + 18}" y="${highY + highH / 2 + 4}" text-anchor="middle" class="ic-on-bar" style="font-size:10px;">${y.highPct}%</text>

                <text x="${x + 18}" y="${highY - 9}" text-anchor="middle" class="${isDef ? 'ic-val-accent' : 'ic-val'}">${y.midHighPct}%</text>
                <text x="${x + 18}" y="${bBaseY + 19}" text-anchor="middle" class="ic-yr">${y.year}</text>
                <text x="${x + 18}" y="${bBaseY + 34}" text-anchor="middle" class="ic-tick">${y.archGen}版</text>
              </g>
            `;
          })
          .join('')}
      </g>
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
    <figure class="ic-card${compact ? ' ic-card--compact' : ''}" data-ic-chart data-ic-kind="evolution" data-ic-default="2026" data-ic-items="${esc(JSON.stringify(itemsPayload))}">
      <div class="ic-head">
        <div class="ic-title-wrap">
          <span class="ic-kicker">图 1 · 量化演进双轨</span>
          <h3 class="ic-title">${esc(captionOverride || '去选择题化与布鲁姆高阶思维攀升（2021—2026）')}</h3>
        </div>
        ${renderToolbar({
          compact,
          inDeck,
          tableId: `${uid}-tbl`,
          modes: [
            { id: 'both', label: '双轨全景' },
            { id: 'objective', label: '客观出清' },
            { id: 'bloom', label: '布鲁姆三层' },
          ],
        })}
      </div>
      <div class="ic-body">
        <div class="ic-svg-wrap">${svg}</div>
        <div class="ic-legend" aria-label="图例">
          <span class="ic-leg-item"><span class="ic-leg-dot" style="background:var(--accent);"></span>2025–2026 极值 / 2026 高阶</span>
          <span class="ic-leg-item"><span class="ic-leg-dot" style="background:var(--ink); opacity:0.84;"></span>高阶：思辨评价与书面创造</span>
          <span class="ic-leg-item"><span class="ic-leg-dot" style="background:var(--indigo); opacity:0.86;"></span>中阶：情境应用与显微分析</span>
          <span class="ic-leg-item"><span class="ic-leg-dot" style="background:var(--bg-muted); border:1px solid var(--rule-strong);"></span>低阶：识记与基础理解</span>
        </div>
      </div>
      <div class="ic-readout" data-ic-readout aria-live="polite">
        <div class="ic-readout-main">
          <span class="ic-readout-title">${defaultYr.year} 年山西中考语文</span>
          <span class="ic-readout-tag">${esc(defaultYr.arch)}</span>
          <div class="ic-readout-metrics">
            <span>客观择序：<strong>${defaultYr.objectiveScore} 分（${defaultYr.objectivePct}%）</strong></span>
            <span>纯主观：<strong>99.17%</strong></span>
            <span>中高阶合计：<strong>${defaultYr.midHighPct}%（101 分）</strong></span>
            <span>低阶识记：<strong>${defaultYr.lowPct}%（19 分）</strong></span>
          </div>
        </div>
        <span class="ic-readout-hint">悬停或点击年份联动细读</span>
      </div>
      <div id="${uid}-tbl">${tableHtml}</div>
    </figure>
  `;
}

/* ============================================================================
   图 2：2024 结构重构账本与 2026「70 分大读写」输出负荷全景 (structure / writing)
   ============================================================================ */
function renderStructure({ compact = false, inDeck = false, captionOverride = '' }) {
  const years = stats.yearly;
  const tasks = stats.writingBreakdown2026;
  const uid = `ic-str-${Math.random().toString(36).slice(2, 7)}`;

  const aBaseY = 232;
  const aScale = 152 / 120; // 120 分 = 152px
  const aStartX = 48;
  const aStep = 56;

  const segDefs = [
    { key: 'classical', label: '古典诗文与书法', cls: 'c-slate' },
    { key: 'usageBooks', label: '语用与名著', cls: 'c-jade' },
    { key: 'literature', label: '现代文学阅读', cls: 'c-indigo' },
    { key: 'reality', label: '议论与非连', cls: 'c-ochre' },
    { key: 'essay', label: '大作文(含书写)', cls: 'c-accent' },
  ];

  const itemsPayload = [
    ...years.map((y) => ({
      key: `yr-${y.year}`,
      title: `${y.year} 年卷面 120 分结构`,
      tag: y.arch,
      metrics: [
        `古典：${y.segments.classical}分`,
        `语用名著：${y.segments.usageBooks}分`,
        `文学阅读：${y.segments.literature}分`,
        `现实议论非连：${y.segments.reality}分`,
        `大作文：${y.segments.essay}分`,
        `硬字数写作：${y.writingScore}分 / ≥${y.minWords}字`,
      ],
      desc:
        y.year >= 2024
          ? '3.0 时代定型：古典精简 3 分、现实整合 5 分，语用名著扩至 12 分，大作文增拨 5 分至 40 分。'
          : '2.0 三板块 17 题时期：读·书 / 读·思 / 读·写并立，大作文为 35 分。',
    })),
    ...tasks.map((t) => ({
      key: `task-${t.id}`,
      title: t.label,
      tag: `${t.score} 分 · ${t.pct}%`,
      metrics: [
        `分值：${t.score} / 120 分`,
        `占全卷：${t.pct}%`,
        `字数要求：${t.minWords}`,
        t.isWriting ? '归属：五道硬字数写作（合计 70 分 / 58.3%）' : '归属：非硬字数基础与精读小题',
      ],
      desc: t.detail,
    })),
  ];

  const svg = `
    <svg class="ic-svg" viewBox="0 0 840 282" role="img" aria-label="山西省中考语文2021至2026卷面结构重组与2026年70分大读写负荷交互图">
      <!-- Panel A: 六年板块堆叠 -->
      <g data-panel="arch">
        <text x="16" y="22" class="ic-subtitle">A · 六年功能板块分值重组（2024 大重构与作文涨分）</text>
        <text x="16" y="40" class="ic-note">2.0 三板块 17 题 → 3.0 四大主题板块 16 题（大作文 35→40 分）</text>

        ${[0, 40, 80, 120]
          .map((t) => {
            const ty = aBaseY - Math.round(t * aScale);
            return `
              <line x1="38" y1="${ty}" x2="394" y2="${ty}" class="${t === 0 ? 'ic-axis' : 'ic-grid'}" />
              <text x="32" y="${ty + 3.5}" text-anchor="end" class="ic-tick">${t}</text>
            `;
          })
          .join('')}

        <!-- 2.0 / 3.0 分界虚线 -->
        <line x1="210" y1="54" x2="210" y2="254" class="s-indigo" stroke-width="1.35" stroke-dasharray="4 4" />
        <text x="128" y="66" text-anchor="middle" class="ic-note" style="font-weight:700;">2.0 三板块期 (17题)</text>
        <text x="302" y="66" text-anchor="middle" class="ic-lbl-strong" style="font-size:11px;">3.0 四板块期 (16题)</text>

        ${years
          .map((y, i) => {
            const x = aStartX + i * aStep;
            let cursorY = aBaseY;
            const rects = segDefs
              .map((seg) => {
                const val = y.segments[seg.key];
                const h = Math.round(val * aScale);
                cursorY -= h;
                const textCls = seg.key === 'essay' || seg.key === 'classical' || seg.key === 'literature' || seg.key === 'usageBooks' ? 'ic-on-bar' : 'ic-on-bar';
                return `
                  <rect x="${x}" y="${cursorY}" width="34" height="${h - 1}" rx="1.5" class="${seg.cls}" opacity="${seg.key === 'essay' ? '0.94' : '0.86'}" />
                  ${h >= 16 ? `<text x="${x + 17}" y="${cursorY + h / 2 + 3.5}" text-anchor="middle" class="${textCls}" style="font-size:9.5px;">${val}</text>` : ''}
                `;
              })
              .join('');

            return `
              <g data-item="yr-${y.year}" tabindex="0" role="button" aria-label="${y.year}年（${y.arch}）：古典${y.segments.classical}分，语用名著${y.segments.usageBooks}分，文学${y.segments.literature}分，现实${y.segments.reality}分，作文${y.segments.essay}分">
                <rect x="${x - 6}" y="70" width="46" height="184" class="ic-hit" />
                ${rects}
                <text x="${x + 17}" y="${aBaseY + 18}" text-anchor="middle" class="ic-yr">${y.year}</text>
              </g>
            `;
          })
          .join('')}
      </g>

      <line x1="416" y1="16" x2="416" y2="262" class="ic-divider" data-panel="divider" />

      <!-- Panel B: 2026 大读写拆解 -->
      <g data-panel="writing">
        <text x="438" y="22" class="ic-subtitle">B · 2026「大读写」拆解：5 道硬字数写作合计 70 分</text>
        <text x="438" y="40" class="ic-note">最低字数红线 1,010 字 · 考场实际手写总量约 1,350–1,600 字</text>

        ${tasks
          .map((t, idx) => {
            const y = 62 + idx * 33;
            const maxBarW = 180;
            const barW = Math.max(Math.round((t.score / 50) * maxBarW), 20);
            const cls = idx === 0 ? 'c-accent' : idx === 1 ? 'c-indigo' : idx === 2 ? 'c-ochre' : idx === 3 || idx === 4 ? 'c-jade' : 'c-muted';
            const isDef = idx === 0;
            return `
              <g data-item="task-${t.id}" tabindex="0" role="button" aria-label="${t.label}：${t.score}分，占${t.pct}%，要求${t.minWords}" class="${isDef ? 'is-active' : ''}">
                <rect x="432" y="${y - 4}" width="402" height="30" rx="4" class="ic-hit" />
                <text x="546" y="${y + 11}" text-anchor="end" class="${idx === 0 ? 'ic-lbl-strong' : 'ic-lbl'}" style="font-size:11.5px;">${esc(t.short)}</text>
                <text x="546" y="${y + 23}" text-anchor="end" class="ic-tick" style="font-size:9.5px;">${esc(t.minWords)}</text>

                <rect x="556" y="${y + 1}" width="${maxBarW}" height="20" rx="3" class="c-muted" opacity="0.35" />
                <rect x="556" y="${y + 1}" width="${barW}" height="20" rx="3" class="${cls}" opacity="${t.isWriting ? '0.92' : '0.88'}" />
                <text x="${556 + barW + 8}" y="${y + 15}" class="${idx === 0 ? 'ic-val-accent' : 'ic-val'}" style="font-size:11px;">${t.score}分 (${t.pct}%)</text>
              </g>
            `;
          })
          .join('')}

        <!-- 汇总框 -->
        <rect x="438" y="258" width="388" height="20" rx="4" class="ic-quad-bg" />
        <text x="632" y="272" text-anchor="middle" class="ic-lbl-strong" style="font-size:10.5px;">五道硬字数任务汇总：70 / 120 分 (58.3%) · 底线 1,010 字 · 实写 1,350–1,600 字</text>
      </g>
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

  const def = tasks[0];

  return `
    <figure class="ic-card${compact ? ' ic-card--compact' : ''}" data-ic-chart data-ic-kind="structure" data-ic-default="task-${def.id}" data-ic-items="${esc(JSON.stringify(itemsPayload))}">
      <div class="ic-head">
        <div class="ic-title-wrap">
          <span class="ic-kicker">图 2 · 结构重构与读写负荷</span>
          <h3 class="ic-title">${esc(captionOverride || '2024 卷面结构重构账本与 2026「70 分大读写」负荷全景')}</h3>
        </div>
        ${renderToolbar({
          compact,
          inDeck,
          tableId: `${uid}-tbl`,
          modes: [
            { id: 'both', label: '双图并览' },
            { id: 'arch', label: '六年板块重组' },
            { id: 'writing', label: '70 分大读写' },
          ],
        })}
      </div>
      <div class="ic-body">
        <div class="ic-svg-wrap">${svg}</div>
        <div class="ic-legend" aria-label="板块色阶图例">
          ${segDefs
            .map(
              (s) =>
                `<span class="ic-leg-item"><span class="ic-leg-dot" style="background:var(--${s.cls.slice(2)});"></span>${s.label}</span>`
            )
            .join('')}
        </div>
      </div>
      <div class="ic-readout" data-ic-readout aria-live="polite">
        <div class="ic-readout-main">
          <span class="ic-readout-title">${esc(def.label)}</span>
          <span class="ic-readout-tag">${def.score} 分 · ${def.pct}%</span>
          <div class="ic-readout-metrics"><span>${esc(def.detail)}</span></div>
        </div>
        <span class="ic-readout-hint">点击年份柱或写作任务条查看明细</span>
      </div>
      <div id="${uid}-tbl">${tableHtml}</div>
    </figure>
  `;
}

/* ============================================================================
   图 3：2025—2027 山西中考计分改革：总分瘦身与语文战略权重跃升 (policy)
   ============================================================================ */
function renderPolicy({ compact = false, inDeck = false, captionOverride = '' }) {
  const policy = stats.policy;
  const uid = `ic-pol-${Math.random().toString(36).slice(2, 7)}`;

  const baseY = 252;
  const chartH = 148;
  // Left axis: 0..1000分; Right axis: 0..20%
  const mapScoreY = (val) => Math.round(baseY - (val / 1000) * chartH);
  const mapWeightY = (pct) => Math.round(baseY - (pct / 20) * chartH);
  const groupXs = [150, 390, 630];

  const weightPts = policy
    .map((p, i) => `${groupXs[i] + 34},${mapWeightY(p.weight)}`)
    .join(' ');

  const itemsPayload = policy.map((p, i) => ({
    key: `pol-${i}`,
    title: `${p.cohort} · ${p.stage}`,
    tag: `总分 ${p.total} 分 · 语文占 ${p.weight.toFixed(2)}%`,
    metrics: [
      `计分项：${p.countItems} 项`,
      `历史考试：${p.historyMode}`,
      `同分规则：${p.tieBreaker}`,
    ],
    desc: p.items,
  }));

  const svg = `
    <svg class="ic-svg" viewBox="0 0 780 298" role="img" aria-label="2025至2027年山西中考总分由850分瘦身至720分，语文120分权重由14.12%跃升至16.67%交互图">
      <!-- 顶部独立留白区：2027 战略三重叠加卡片（与下方柱顶完全分离，零遮挡） -->
      <rect x="196" y="10" width="388" height="54" rx="6" class="ic-quad-bg" />
      <text x="390" y="28" text-anchor="middle" class="ic-lbl-strong" style="font-size:11.5px;">2027 战略三重叠加</text>
      <text x="390" y="44" text-anchor="middle" class="ic-note" style="font-size:10.5px;">① 语文权重骤增 +2.55%（达 1/6） · ② 历史开卷撬动 270 分</text>
      <text x="390" y="58" text-anchor="middle" class="ic-note" style="font-size:10.5px;">③ 总分缩水 130 分，太原等多地同分第一顺位先比语文</text>

      <text x="60" y="88" class="ic-note">左轴：中考计分总分（分）</text>
      <text x="720" y="88" text-anchor="end" class="ic-lbl-strong" style="font-size:11px;">右轴：语文 120 分占比（%）</text>

      <!-- 左右双纵轴刻度 -->
      ${[0, 250, 500, 750, 1000]
        .map((v, idx) => {
          const ty = mapScoreY(v);
          const pctTick = idx * 5;
          return `
            <line x1="60" y1="${ty}" x2="720" y2="${ty}" class="${v === 0 ? 'ic-axis' : 'ic-grid'}" />
            <text x="52" y="${ty + 3.5}" text-anchor="end" class="ic-tick">${v}分</text>
            <text x="728" y="${ty + 3.5}" text-anchor="start" class="ic-tick">${pctTick}%</text>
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
            <g data-item="pol-${i}" tabindex="0" role="button" aria-label="${p.cohort}（${p.stage}）：总分${p.total}分，语文占${p.weight.toFixed(2)}%" class="${is2027 ? 'is-active' : ''}">
              <rect x="${cx - 72}" y="96" width="144" height="190" class="ic-hit" />
              <!-- 总分柱 -->
              <rect x="${cx - 58}" y="${scoreY}" width="54" height="${scoreH}" rx="3" class="${is2027 ? 'c-indigo' : 'c-slate'}" opacity="${is2027 ? '0.94' : '0.68'}" />
              <text x="${cx - 31}" y="${scoreY + 20}" text-anchor="middle" class="ic-on-bar">${p.total}分</text>
              <!-- 权重柱 -->
              <rect x="${cx + 4}" y="${wtY}" width="54" height="${wtH}" rx="3" class="${is2027 ? 'c-accent' : 'c-ochre'}" opacity="${is2027 ? '0.94' : '0.78'}" />
              <text x="${cx + 31}" y="${wtY - 11}" text-anchor="middle" class="${is2027 ? 'ic-val-accent' : 'ic-val'}">${p.weight.toFixed(2)}%</text>
              <!-- X 轴标签 -->
              <text x="${cx}" y="${baseY + 20}" text-anchor="middle" class="${is2027 ? 'ic-lbl-strong' : 'ic-lbl'}">${esc(p.cohort)}</text>
              <text x="${cx}" y="${baseY + 36}" text-anchor="middle" class="ic-note" style="font-size:10.5px;">${esc(p.stage)}</text>
            </g>
          `;
        })
        .join('')}

      <!-- 语文占比折线 -->
      <polyline points="${weightPts}" class="s-accent" stroke-width="2.4" stroke-linecap="round" />
      ${policy
        .map((p, i) => {
          const px = groupXs[i] + 34;
          const py = mapWeightY(p.weight);
          return `<circle cx="${px}" cy="${py}" r="${i === 2 ? 5.5 : 4}" class="c-accent" stroke="var(--surface)" stroke-width="2" pointer-events="none" />`;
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

  const def = policy[2];

  return `
    <figure class="ic-card${compact ? ' ic-card--compact' : ''}" data-ic-chart data-ic-kind="policy" data-ic-default="pol-2" data-ic-items="${esc(JSON.stringify(itemsPayload))}">
      <div class="ic-head">
        <div class="ic-title-wrap">
          <span class="ic-kicker">图 3 · 政策权重跃升</span>
          <h3 class="ic-title">${esc(captionOverride || '2025—2027 山西中考总分瘦身与语文权重跃升')}</h3>
        </div>
        ${renderToolbar({ compact, inDeck, tableId: `${uid}-tbl` })}
      </div>
      <div class="ic-body">
        <div class="ic-svg-wrap">${svg}</div>
        <div class="ic-legend" aria-label="图例">
          <span class="ic-leg-item"><span class="ic-leg-dot" style="background:var(--indigo);"></span>中考计分总分（850 → 720 分）</span>
          <span class="ic-leg-item"><span class="ic-leg-dot" style="background:var(--accent);"></span>语文 120 分占总分权重（14.12% → 16.67%）</span>
        </div>
      </div>
      <div class="ic-sim-bar">
        <div class="ic-sim-ctrl">
          <label for="${uid}-sim">语文提分杠杆试算：</label>
          <input id="${uid}-sim" type="range" min="2" max="20" step="1" value="8" data-policy-sim />
          <span class="tabular" data-policy-gap style="font-weight:700; color:var(--accent);">+8 分</span>
        </div>
        <div class="ic-sim-out" data-policy-out>
          <span>2025 旧制总分拉动 <strong>+0.94%</strong></span>
          <span>2027 新制总分拉动 <strong>+1.11%</strong></span>
          <span>相当于旧制 <strong>+9.4 分</strong> 含金量（+18.1% 杠杆）</span>
        </div>
      </div>
      <div class="ic-readout" data-ic-readout aria-live="polite">
        <div class="ic-readout-main">
          <span class="ic-readout-title">${esc(def.cohort)} · ${esc(def.stage)}</span>
          <span class="ic-readout-tag">总分 ${def.total} 分 · 语文占 ${def.weight.toFixed(2)}%</span>
          <div class="ic-readout-metrics"><span>${esc(def.items)}</span></div>
        </div>
        <span class="ic-readout-hint">点击任意届次柱组对比政策</span>
      </div>
      <div id="${uid}-tbl">${tableHtml}</div>
    </figure>
  `;
}

/* ============================================================================
   图 4：六年 60 空古诗文默写学段分布与高频 Top 12 榜 (dictation)
   ============================================================================ */
function renderDictation({ compact = false, inDeck = false, captionOverride = '' }) {
  const grades = stats.dictationByGrade;
  const top12 = stats.topDictation12;
  const uid = `ic-dic-${Math.random().toString(36).slice(2, 7)}`;

  const aBaseY = 232;
  const aMaxH = 148;
  const aStartX = 44;
  const aStep = 50;

  const itemsPayload = [
    ...grades.map((g) => ({
      key: `gr-${g.short}`,
      title: `${g.grade} · 默写累计 ${g.count} 空`,
      tag: `占全卷默写 ${g.pct}%`,
      metrics: [
        `累计考查：${g.count} / 60 空`,
        g.short === '七下' || g.short === '八上' || g.short === '七上' || g.short === '八下'
          ? '归属：七八年级底盘（合计 38 空 / 63.3%）'
          : '归属：九年级与开放拓展段',
      ],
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

  const svg = `
    <svg class="ic-svg" viewBox="0 0 840 288" role="img" aria-label="2021至2026年山西中考语文60空默写学段分布与高频Top12篇目排行榜交互图">
      <!-- Panel A: 学段柱状 -->
      <g data-panel="grades">
        <text x="16" y="22" class="ic-subtitle">A · 六年 60 空学段分布（七下 26.7% 登顶）</text>
        <text x="16" y="40" class="ic-note">七、八年级合计 38 空占 63.3%，彻底打破初三突击误区</text>

        ${[0, 4, 8, 12, 16]
          .map((t) => {
            const ty = aBaseY - Math.round((t / 16) * aMaxH);
            return `
              <line x1="34" y1="${ty}" x2="394" y2="${ty}" class="${t === 0 ? 'ic-axis' : 'ic-grid'}" />
              <text x="28" y="${ty + 3.5}" text-anchor="end" class="ic-tick">${t}空</text>
            `;
          })
          .join('')}

        <!-- 核心结论框 -->
        <rect x="206" y="56" width="182" height="44" rx="5" class="ic-quad-bg" />
        <text x="297" y="73" text-anchor="middle" class="ic-lbl-strong" style="font-size:10.5px;">七、八年级占 63.3%（38 空）</text>
        <text x="297" y="90" text-anchor="middle" class="ic-note" style="font-size:10px;">点击任意学段联动高亮右侧高频篇</text>

        ${grades
          .map((g, i) => {
            const x = aStartX + i * aStep;
            const h = Math.max(Math.round((g.count / 16) * aMaxH), 16);
            const barY = aBaseY - h;
            const cls = i === 0 ? 'c-accent' : g.short === '全开放' ? 'c-ochre' : i <= 2 ? 'c-indigo' : 'c-slate';
            return `
              <g data-item="gr-${g.short}" data-grade-link="${g.short}" tabindex="0" role="button" aria-label="${g.grade}：${g.count}空（${g.pct}%）" class="${i === 0 ? 'is-active' : ''}">
                <rect x="${x - 6}" y="58" width="44" height="202" class="ic-hit" />
                <rect x="${x}" y="${barY}" width="32" height="${h}" rx="3" class="${cls}" opacity="${i === 0 ? '0.94' : '0.84'}" />
                <text x="${x + 16}" y="${barY - 7}" text-anchor="middle" class="${i === 0 ? 'ic-val-accent' : 'ic-val'}" style="font-size:10.5px;">${g.count}空</text>
                <text x="${x + 16}" y="${aBaseY + 18}" text-anchor="middle" class="ic-lbl" style="font-size:11px;">${esc(g.short)}</text>
                <text x="${x + 16}" y="${aBaseY + 34}" text-anchor="middle" class="ic-tick" style="font-size:9.5px;">${g.pct}%</text>
              </g>
            `;
          })
          .join('')}
      </g>

      <line x1="414" y1="16" x2="414" y2="270" class="ic-divider" data-panel="divider" />

      <!-- Panel B: Top 12 排行榜 -->
      <g data-panel="top12">
        <text x="434" y="22" class="ic-subtitle">B · 六年默写高频复现 Top 12 篇目榜</text>
        <text x="434" y="40" class="ic-note">横条为累计考查空数 · 点击篇目查看入卷年份与 2027 预警</text>

        ${top12
          .map((p, idx) => {
            const y = 52 + idx * 19;
            const maxW = 165;
            const barW = Math.round((p.blanks / 5) * maxW);
            const isTop = idx < 4;
            return `
              <g data-item="top-${idx}" data-poem-grade="${p.grade}" tabindex="0" role="button" aria-label="${p.title}（${p.grade}）：${p.times}次考查，累计${p.blanks}空，年份${p.years}">
                <rect x="430" y="${y - 2}" width="404" height="18" rx="3" class="ic-hit" />
                <text x="582" y="${y + 10.5}" text-anchor="end" class="${isTop ? 'ic-lbl-strong' : 'ic-lbl'}" style="font-size:11px;">${esc(p.title)}</text>
                <rect x="590" y="${y + 1}" width="${maxW}" height="12" rx="2" class="c-muted" opacity="0.35" />
                <rect x="590" y="${y + 1}" width="${barW}" height="12" rx="2" class="${isTop ? 'c-accent' : 'c-indigo'}" opacity="${isTop ? '0.9' : '0.78'}" />
                <text x="${590 + barW + 7}" y="${y + 10.5}" class="${isTop ? 'ic-val-accent' : 'ic-val'}" style="font-size:10px;">${p.times}次 / ${p.blanks}空</text>
              </g>
            `;
          })
          .join('')}
      </g>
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

  const def = grades[0];

  return `
    <figure class="ic-card${compact ? ' ic-card--compact' : ''}" data-ic-chart data-ic-kind="dictation" data-ic-default="gr-七下" data-ic-items="${esc(JSON.stringify(itemsPayload))}">
      <div class="ic-head">
        <div class="ic-title-wrap">
          <span class="ic-kicker">图 4 · 60 空默写大数据</span>
          <h3 class="ic-title">${esc(captionOverride || '2021—2026 六年 60 空古诗文默写学段结构与高频 Top 12 榜')}</h3>
        </div>
        ${renderToolbar({
          compact,
          inDeck,
          tableId: `${uid}-tbl`,
          modes: [
            { id: 'both', label: '双图并览' },
            { id: 'grades', label: '学段分布' },
            { id: 'top12', label: '高频 Top 12' },
          ],
        })}
      </div>
      <div class="ic-body">
        <div class="ic-svg-wrap">${svg}</div>
      </div>
      <div class="ic-readout" data-ic-readout aria-live="polite">
        <div class="ic-readout-main">
          <span class="ic-readout-title">${esc(def.grade)} · 默写累计 ${def.count} 空</span>
          <span class="ic-readout-tag">占全卷默写 ${def.pct}%</span>
          <div class="ic-readout-metrics"><span>${esc(def.note)}</span></div>
        </div>
        <span class="ic-readout-hint">点击左侧学段联动高亮右侧高频篇目</span>
      </div>
      <div id="${uid}-tbl">${tableHtml}</div>
    </figure>
  `;
}

/* ============================================================================
   图 5：全国七大标杆省市中考语文三维定位图 (national) — 彻底取代 PNG 截图！
   ============================================================================ */
function renderNational({ compact = false, inDeck = false, captionOverride = '' }) {
  const provinces = stats.nationalBenchmark;
  const uid = `ic-nat-${Math.random().toString(36).slice(2, 7)}`;

  // Bubble coordinate system:
  // X: objectivePct 0% -> 14.5% mapped to x: 74 -> 776 (left = purer subjective!)
  // Y: writingPct 38% -> 66% mapped to y: 264 -> 32 (top = heavier writing!)
  const xMin = 0, xMax = 14.5, xLeft = 74, xRight = 776;
  const yMin = 38, yMax = 66, yBottom = 264, yTop = 32;

  const mapX = (objPct) => Math.round(xLeft + ((objPct - xMin) / (xMax - xMin)) * (xRight - xLeft));
  const mapY = (wrPct) => Math.round(yBottom - ((wrPct - yMin) / (yMax - yMin)) * (yBottom - yTop));
  const mapR = (dur) => (dur >= 150 ? 21 : dur >= 120 ? 17 : 14.5);

  const labelOffsets = {
    shanxi: { dx: 30, dy: 5, anchor: 'start' },
    zhejiang: { dx: -24, dy: 5, anchor: 'end' },
    jiangsu: { dx: 28, dy: -6, anchor: 'start' },
    beijing: { dx: 0, dy: 38, anchor: 'middle' },
    henan: { dx: 0, dy: -26, anchor: 'middle' },
    shanghai: { dx: 0, dy: 30, anchor: 'middle' },
    guangdong: { dx: 24, dy: 4, anchor: 'start' },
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
      `语文满分：${p.fullScore}`,
      `客观选择估算：${p.objectiveRange}`,
      `广义读写权重：${p.writingRange}`,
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
    <svg class="ic-svg" viewBox="0 0 820 318" role="img" aria-label="全国七大标杆省市中考语文纯主观度、广义写作权重与考试时长三维定位交互图">
      <!-- 画布底板 -->
      <rect x="${xLeft}" y="${yTop}" width="${xRight - xLeft}" height="${yBottom - yTop}" rx="8" class="ic-panel-bg" />

      <!-- 网格与刻度 -->
      ${[0, 2, 4, 6, 8, 10, 12, 14]
        .map((v) => {
          const x = mapX(v);
          return `
            <line x1="${x}" y1="${yTop}" x2="${x}" y2="${yBottom}" class="ic-grid" />
            <text x="${x}" y="${yBottom + 18}" text-anchor="middle" class="ic-tick">${v}%</text>
          `;
        })
        .join('')}

      ${[40, 45, 50, 55, 60]
        .map((v) => {
          const y = mapY(v);
          return `
            <line x1="${xLeft}" y1="${y}" x2="${xRight}" y2="${y}" class="ic-grid" />
            <text x="${xLeft - 10}" y="${y + 4}" text-anchor="end" class="ic-tick">${v}%</text>
          `;
        })
        .join('')}

      <!-- 全国独孤象限高亮框（顶部留白 22px，与山西气泡零碰撞） -->
      <rect x="${mapX(0.15)}" y="${mapY(65.0)}" width="${mapX(4.8) - mapX(0.15)}" height="${mapY(53.4) - mapY(65.0)}" rx="8" class="ic-quad-bg" />
      <text x="${mapX(2.48)}" y="${mapY(63.1)}" text-anchor="middle" class="ic-lbl-strong" style="font-size:11px;">全国独孤象限：极低客观选择 × 极高读写输出</text>

      <!-- 动态准星线（交互选中省市时移动） -->
      <g data-crosshair pointer-events="none" opacity="0.65">
        <line data-ch-x x1="${sxX}" y1="${sxY}" x2="${sxX}" y2="${yBottom}" class="s-accent" stroke-width="1.2" stroke-dasharray="3 3" />
        <line data-ch-y x1="${xLeft}" y1="${sxY}" x2="${sxX}" y2="${sxY}" class="s-accent" stroke-width="1.2" stroke-dasharray="3 3" />
      </g>

      <!-- 轴标题 -->
      <text x="${(xLeft + xRight) / 2}" y="306" text-anchor="middle" class="ic-lbl" style="font-size:12px;">客观选择题占全卷分值估算比例（%）← 越靠左越“纯主观化”</text>
      <text x="20" y="${(yTop + yBottom) / 2}" text-anchor="middle" class="ic-lbl" style="font-size:12px;" transform="rotate(-90 20 ${(yTop + yBottom) / 2})">广义大作文 + 微写作权重（%）↑ 越靠上越重读写</text>

      <!-- 七省市气泡 -->
      ${provinces
        .map((p) => {
          const cx = mapX(p.objectivePct);
          const cy = mapY(p.writingPct);
          const r = mapR(p.duration);
          const lo = labelOffsets[p.id] || { dx: 0, dy: -r - 8, anchor: 'middle' };
          const cls = colorMap[p.id] || 'c-indigo';
          const isSX = p.id === 'shanxi';
          return `
            <g data-item="${p.id}" data-dur="${p.duration}" tabindex="0" role="button" aria-label="${p.name}：客观题估算${p.objectiveRange}，广义写作${p.writingRange}，考试时长${p.duration}分钟" class="${isSX ? 'is-active' : ''}">
              ${isSX ? `<circle cx="${cx}" cy="${cy}" r="${r + 8}" fill="var(--accent-soft)" stroke="var(--accent-border)" stroke-width="1.2" />` : ''}
              <circle cx="${cx}" cy="${cy}" r="${r}" class="${cls}" opacity="${isSX ? '0.94' : '0.84'}" stroke="var(--surface)" stroke-width="2" />
              <text x="${cx}" y="${cy + 3.5}" text-anchor="middle" class="ic-on-bar" style="font-size:${r > 14 ? '10.5' : '9'}px;">${p.duration}m</text>
              <text x="${cx + lo.dx}" y="${cy + lo.dy}" text-anchor="${lo.anchor}" class="${isSX ? 'ic-lbl-strong' : 'ic-lbl'}" style="font-size:${isSX ? '13' : '11.5'}px;">${esc(p.name)}</text>
            </g>
          `;
        })
        .join('')}
    </svg>
  `;

  // Panel 2 (alternate mode): Horizontal side-by-side comparison bars for all 7 provinces
  const compareSvg = `
    <svg class="ic-svg" viewBox="0 0 820 278" role="img" aria-label="全国七大标杆省市纯主观化占比与广义读写占比横向对比图">
      <text x="16" y="22" class="ic-subtitle">七省市「纯主观化程度」与「广义读写权重」双指标横评</text>
      <text x="16" y="40" class="ic-note">点击任意省市条查看完整命题定位</text>

      <text x="128" y="64" class="ic-tick">纯主观化程度（100% − 客观占比）</text>
      <text x="488" y="64" class="ic-tick">广义写作占总分权重（大作文 + 微写作）</text>

      ${provinces
        .map((p, idx) => {
          const y = 76 + idx * 28;
          const subjPct = Number((100 - p.objectivePct).toFixed(2));
          const subjW = Math.round(((subjPct - 80) / 20) * 260); // 80%..100% zoomed scale
          const wrW = Math.round((p.writingPct / 65) * 250);
          const isSX = p.id === 'shanxi';
          return `
            <g data-item="${p.id}" data-dur="${p.duration}" tabindex="0" role="button" aria-label="${p.name}：纯主观${subjPct}%，广义写作${p.writingPct}%" class="${isSX ? 'is-active' : ''}">
              <rect x="8" y="${y - 3}" width="804" height="24" rx="4" class="ic-hit" />
              <text x="116" y="${y + 13}" text-anchor="end" class="${isSX ? 'ic-lbl-strong' : 'ic-lbl'}">${esc(p.short)} (${p.duration}m)</text>
              <rect x="128" y="${y + 2}" width="260" height="14" rx="2.5" class="c-muted" opacity="0.35" />
              <rect x="128" y="${y + 2}" width="${subjW}" height="14" rx="2.5" class="${isSX ? 'c-accent' : 'c-indigo'}" opacity="${isSX ? '0.94' : '0.78'}" />
              <text x="${128 + subjW + 7}" y="${y + 13}" class="${isSX ? 'ic-val-accent' : 'ic-val'}" style="font-size:10.5px;">${subjPct}%</text>

              <rect x="488" y="${y + 2}" width="250" height="14" rx="2.5" class="c-muted" opacity="0.35" />
              <rect x="488" y="${y + 2}" width="${wrW}" height="14" rx="2.5" class="${isSX ? 'c-accent' : 'c-jade'}" opacity="${isSX ? '0.94' : '0.82'}" />
              <text x="${488 + wrW + 7}" y="${y + 13}" class="${isSX ? 'ic-val-accent' : 'ic-val'}" style="font-size:10.5px;">${p.writingPct}%</text>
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
    <figure class="ic-card${compact ? ' ic-card--compact' : ''}" data-ic-chart data-ic-kind="national" data-ic-default="shanxi" data-ic-items="${esc(JSON.stringify(itemsPayload))}">
      <div class="ic-head">
        <div class="ic-title-wrap">
          <span class="ic-kicker">图 5 · 全国七省市三维坐标</span>
          <h3 class="ic-title">${esc(captionOverride || '全国七大标杆省市中考语文「纯主观度 × 写作权重 × 时长」定位图')}</h3>
        </div>
        ${renderToolbar({
          compact,
          inDeck,
          tableId: `${uid}-tbl`,
          modes: [
            { id: 'bubble', label: '三维气泡定位' },
            { id: 'compare', label: '双指标横评' },
          ],
        })}
      </div>
      <div class="ic-body">
        <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:0.5rem 1rem; margin-block-end:0.65rem;">
          <span style="font-size:0.78rem; color:var(--ink-tertiary);">气泡大小 = 考试时长 · 按时长筛选高亮：</span>
          <div class="ic-seg" role="group" aria-label="按考试时长筛选省市">
            <button type="button" class="ic-seg-btn is-active" data-dur-filter="all" aria-pressed="true">全部 7 省</button>
            <button type="button" class="ic-seg-btn" data-dur-filter="150" aria-pressed="false">150 分钟</button>
            <button type="button" class="ic-seg-btn" data-dur-filter="120" aria-pressed="false">120 分钟</button>
            <button type="button" class="ic-seg-btn" data-dur-filter="100" aria-pressed="false">100 分钟</button>
          </div>
        </div>
        <div class="ic-svg-wrap" data-view-panel="bubble">${bubbleSvg}</div>
        <div class="ic-svg-wrap" data-view-panel="compare" hidden>${compareSvg}</div>
      </div>
      <div class="ic-readout" data-ic-readout aria-live="polite">
        <div class="ic-readout-main">
          <span class="ic-readout-title">${esc(sx.name)}</span>
          <span class="ic-readout-tag">${esc(sx.quadrant)} · ${sx.duration} 分钟</span>
          <div class="ic-readout-metrics">
            <span>客观估算：<strong>${esc(sx.objectiveRange)}</strong></span>
            <span>广义写作：<strong>${esc(sx.writingRange)}</strong></span>
            <span>${esc(sx.tag)}</span>
          </div>
        </div>
        <span class="ic-readout-hint">点击或悬停任意省市气泡对标</span>
      </div>
      <div id="${uid}-tbl">${tableHtml}</div>
    </figure>
  `;
}

/* ============================================================================
   教材展厅专属交互图：七上至九下六册能力演进与修订图谱 (textbooks)
   ============================================================================ */
function renderTextbooksMap({ compact = false, inDeck = false, captionOverride = '' }) {
  const vols = textbooks.volumes;
  const uid = `ic-tb-${Math.random().toString(36).slice(2, 7)}`;

  const itemsPayload = vols.map((v) => ({
    key: v.id,
    title: `${v.name}（${v.stage}）`,
    tag: v.launch,
    metrics: [
      `结构：${v.structure}`,
      `整本书导读：${v.books.guided}`,
      `自主阅读：${v.books.independent}`,
    ],
    desc: `山西中考衔接：${v.shanxiLink}`,
  }));

  const stepColors = ['c-jade', 'c-jade', 'c-indigo', 'c-indigo', 'c-accent', 'c-ochre'];
  const heights = [56, 74, 96, 114, 138, 126];
  const baseY = 228;

  const svg = `
    <svg class="ic-svg" viewBox="0 0 820 272" role="img" aria-label="2024至2026修订版部编初中语文七上至九下六册能力阶梯与修订强度交互图">
      <!-- 三阶段背景区（顶部留足 42px 阶段眉栏，与最高柱标签零碰撞） -->
      <rect x="28" y="14" width="248" height="214" rx="8" fill="var(--jade-soft)" />
      <rect x="286" y="14" width="248" height="214" rx="8" fill="var(--indigo-soft)" />
      <rect x="544" y="14" width="248" height="214" rx="8" fill="var(--accent-soft)" />

      <text x="152" y="36" text-anchor="middle" class="ic-lbl" style="fill:var(--jade); font-weight:700;">第一阶段 · 七年级筑基</text>
      <text x="410" y="36" text-anchor="middle" class="ic-lbl" style="fill:var(--indigo); font-weight:700;">第二阶段 · 八年级文体分水岭</text>
      <text x="668" y="36" text-anchor="middle" class="ic-lbl-strong">第三阶段 · 九年级思辨收官</text>

      <line x1="28" y1="${baseY}" x2="792" y2="${baseY}" class="ic-axis" />

      ${vols
        .map((v, i) => {
          const x = 56 + i * 124;
          const h = heights[i];
          const barY = baseY - h;
          const newCount = v.writing.filter((w) => w.includes('新增') || w.includes('升级')).length;
          const isDefault = v.id === 'g9a';
          return `
            <g data-item="${v.id}" data-vol-jump="${v.id}" tabindex="0" role="button" aria-label="${v.name}：${v.stage}，${v.launch}" class="${isDefault ? 'is-active' : ''}">
              <rect x="${x - 16}" y="48" width="112" height="210" class="ic-hit" />
              <rect x="${x}" y="${barY}" width="80" height="${h}" rx="5" class="${stepColors[i]}" opacity="${isDefault ? '0.94' : '0.84'}" />
              <text x="${x + 40}" y="${barY + 24}" text-anchor="middle" class="ic-on-bar" style="font-size:13px;">${esc(v.code)}</text>
              <text x="${x + 40}" y="${barY + 42}" text-anchor="middle" class="ic-on-bar" style="font-size:9.5px; opacity:0.9;">${newCount > 0 ? `写作 +${newCount} 项` : '稳盘巩固'}</text>
              <text x="${x + 40}" y="${barY - 9}" text-anchor="middle" class="${isDefault ? 'ic-val-accent' : 'ic-tick'}" style="font-weight:700;">${esc(v.stage.split(' · ')[1] || v.stage)}</text>
              <text x="${x + 40}" y="${baseY + 19}" text-anchor="middle" class="ic-yr" style="font-size:11px;">${esc(v.launch.replace('已启用', '').replace('正在使用', '在用').replace('拟', ''))}</text>
              <text x="${x + 40}" y="${baseY + 35}" text-anchor="middle" class="ic-tick" style="font-size:9.5px;">${esc(v.books.guided.split('（')[0])}</text>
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

  const def = vols[4];

  return `
    <figure class="ic-card${compact ? ' ic-card--compact' : ''}" data-ic-chart data-ic-kind="textbooks" data-ic-default="g9a" data-ic-items="${esc(JSON.stringify(itemsPayload))}">
      <div class="ic-head">
        <div class="ic-title-wrap">
          <span class="ic-kicker">六册图谱 · 三年阶梯</span>
          <h3 class="ic-title">${esc(captionOverride || '七上至九下修订强度、整本书与中考衔接全景图')}</h3>
        </div>
        ${renderToolbar({ compact, inDeck, tableId: `${uid}-tbl` })}
      </div>
      <div class="ic-body">
        <div class="ic-svg-wrap">${svg}</div>
      </div>
      <div class="ic-readout" data-ic-readout aria-live="polite">
        <div class="ic-readout-main">
          <span class="ic-readout-title">${esc(def.name)}（${esc(def.stage)}）</span>
          <span class="ic-readout-tag">${esc(def.launch)}</span>
          <div class="ic-readout-metrics"><span>山西中考衔接：${esc(def.shanxiLink)}</span></div>
        </div>
        <span class="ic-readout-hint">点击任意册次直达下方逐册详解</span>
      </div>
      <div id="${uid}-tbl">${tableHtml}</div>
    </figure>
  `;
}

/**
 * 统一入口：根据 kind 生成交互式矢量图表 SSR HTML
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

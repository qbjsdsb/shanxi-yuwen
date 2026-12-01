import type { PresSlide } from '../components/PresentationDeck.astro';
import stats from './yearly-stats.json';
import papers from './exam-papers.json';

export const examBriefing: PresSlide[] = [
  { layout: 'cover', section: '三晋语研', title: '山西中考语文', subtitle: '2021—2026 年卷面变化与教学安排' },
  {
    layout: 'table', section: '卷面结构', title: '2024—2026 年采用四个板块',
    headers: ['年份', '板块和卷面分值'],
    rows: papers.filter((paper) => paper.year === 2023 || paper.year === 2024).map((paper) => [
      String(paper.year),
      paper.sections.map((section) => section.name + ' ' + section.score + ' 分').join('　·　'),
    ]),
    takeaway: '两年卷面均为 120 分。',
  },
  {
    layout: 'chart', section: '认知层级', title: '中阶增加 9 分，高阶增加 2 分',
    chartKind: 'evolution',
    bullets: ['2021 年：低阶 30 分，中阶 25 分，高阶 65 分。', '2026 年：低阶 19 分，中阶 34 分，高阶 67 分。'],
    takeaway: '来源：2021—2026 山西中考试卷，认知层级按本站口径编码。',
  },
  {
    layout: 'table', section: '文学阅读', title: '文学短评的任务稳定，选题方式有变化',
    headers: ['卷次', '赏析任务', '要求'],
    rows: [
      ['2022 · 第 15（2）题', '三句点评中选一句作开头', '不少于 150 字'],
      ['2024 · 第 12（2）题', '围绕指定诗句写赏析', '不少于 150 字'],
      ['2026 · 第 12（2）题', '两句点评中选一句写赏析', '不少于 150 字'],
    ],
    takeaway: '先读清能否自选观点，再按观点找证据。',
  },
  {
    layout: 'table', section: '作文', title: '近三年都提供两道作文题',
    headers: ['年份', '题目一', '题目二'],
    rows: stats.essays.filter((entry) => entry.year >= 2024).map((entry) => [String(entry.year), entry.track1, entry.track2]),
  },
  {
    layout: 'columns', section: '教学安排', title: '让学生把证据和推理写出来',
    columns: [
      { title: '古诗词赏析', body: '以《蒹葭》为例，从芦苇、霜露和秋水解释为什么会有追寻不得的怅惘。' },
      { title: '文学短评', body: '拿《千里寻恩记》同一句口头禅的三个情境作对照，细说它怎样表现人物性情。' },
      { title: '信息与表达', body: '让同桌仅凭文字复原口袋公园布局，再回到图例核对方位和设施。' },
    ],
  },
];

export const textbookBriefing: PresSlide[] = [
  { layout: 'cover', section: '三晋语研', title: '统编初中语文六册', subtitle: '单元备课与山西真题对读' },
  {
    layout: 'columns', section: '三年备课', title: '从阅读方法到独立分析',
    columns: [
      { title: '七年级', body: '以朗读、默读、批注积累通用阅读方法，练习从词句和情节概括人物。' },
      { title: '八年级', body: '按文体阅读。对照新闻事实、说明顺序和诗歌意象，转换阅读方法。' },
      { title: '九年级', body: '用文学证据支持评价，用论据和推理支持观点。' },
    ],
    takeaway: '编排依据：人民教育出版社编者解读及本站分册研究。',
  },
  {
    layout: 'table', section: '六册要点', title: '每册先确定学生要做什么',
    headers: ['册次', '课堂任务', '学生能交出的成果'],
    rows: [
      ['七上', '品词句，找关键信息', '朗读标注、摘录'],
      ['七下', '结合细节分析人物', '人物行动与情感批注'],
      ['八上', '辨新闻事实，按顺序说明特征', '新闻导语、图文说明'],
      ['八下', '用事理解释现象，连起意象与情绪', '证据表、诗歌短评'],
      ['九上', '分析情节作用，说明论据怎样支持观点', '短评、论证图'],
      ['九下（2018 年版）', '用语言和行动证据解读人物', '小说或戏剧片段评析'],
    ],
  },
  {
    layout: 'columns', section: '八下对读', title: '《蒹葭》怎样从意象读到情感',
    columns: [
      { title: '教材', body: '找芦苇、霜露和水面，说明景物怎样构成清冷的秋景。' },
      { title: '真题', body: '2026 年第 2 题，用追寻动作与水路阻隔解释怅惘。' },
      { title: '课堂检验', body: '换《关雎》，独立从诗句找证据，再说明情感判断。' },
    ],
  },
  {
    layout: 'columns', section: '备课成果', title: '为单元留下一份可检查的作业',
    columns: [
      { title: '文学阅读', body: '对照两个场景，用一段话说明同一细节怎样写出人物。' },
      { title: '说明与议论', body: '写出一条证据和它支持的判断，并指出其中的推理。' },
      { title: '整本书阅读', body: '定位具体情节，用人物选择及后果说清阅读感受。' },
    ],
  },
];

import { questionLabel } from './exam-research';
import { SITE } from './site';
import { teachingTopics } from './teaching-topics';

export interface PresSlide {
  layout: 'cover' | 'metrics' | 'chart' | 'columns' | 'table' | 'proofing';
  section: string;
  title: string;
  subtitle?: string;
  takeaway?: string;
  meta?: { label: string; value: string }[];
  metrics?: { value: string; label: string; sub: string }[];
  chartKind?: 'evolution' | 'structure' | 'writing' | 'policy' | 'dictation' | 'national';
  bullets?: string[];
  highlightValue?: string;
  highlightLabel?: string;
  columns?: { tag?: string; title: string; body: string; bullets?: string[] }[];
  headers?: string[];
  rows?: string[][];
  proofing?: { text: string; grade: string; oldStr: string; newStr: string; note: string }[];
}

export const examBriefingMetrics = [
  {
    value: '16.67%',
    label: '2027 届语文占总分六分之一',
    sub: '计分总分调整为 720 分，语文仍为 120 分。',
    href: 'https://xxgk.jcgov.cn/szfgzbm/jcsjyj/fdzdgknr_31128/gzdt_31134/202601/t20260104_2304919.shtml',
  },
  {
    value: '17 → 16',
    label: '2024 年起改为四个主题板块',
    sub: '2021—2023 年为三板块、17 道大题，2024—2026 年为四板块、16 道大题。',
    href: SITE.base + '/exams/#papers',
  },
  {
    value: '70 分',
    label: '2026 年五项有最低字数要求的任务',
    sub: '名著分享、短评、图文说明、建言和大作文合计 70 分，含作文书写 3 分。',
    href: SITE.base + '/research/#chart-2',
  },
];

export const literaryBriefingCases = [
  { year: 2022, question: '15-2', choice: '三句点评任选一句作开头', evidence: '用人物行为或语言解释所选点评。' },
  { year: 2024, question: '12-2', choice: '围绕指定诗句赏析', evidence: '找人物在具体处境中的选择，说明它如何印证诗句。' },
  { year: 2026, question: '12-2', choice: '两句点评二选一', evidence: '比较同一句话在不同场景的作用，或对照两个人的行动。' },
];

const poetryExample = [
  { title: '教材', body: '八下第三单元对读《蒹葭》《关雎》，标出意象、动作和各章发生的变化。' },
  { title: '真题', body: '2026 年第 2 题把追寻动作与水路阻隔连起来，解释怅惘的由来。' },
  { title: '课堂检验', body: '换一首诗，让学生独立标出依据，再用自己的话解释情感。' },
];

export const examBriefing: PresSlide[] = [
  {
    layout: 'cover',
    section: '三晋语研 · 5 分钟领导汇报',
    title: '山西中考语文六年演变与教研安排',
    subtitle: '从六年作答要求看教材怎么教、学生怎么练',
    meta: [
      { label: '研究样本', value: '六年原卷 · 99 道大题 / 117 条作答任务' },
      { label: '政策面向', value: '2027 届 720 分新考制（语文 120 分）' },
      { label: '汇报时长', value: '5 分钟 · 配一页摘要' },
    ],
  },
  {
    layout: 'metrics',
    section: '一、卷面变化',
    title: '新考制背景与近年试卷结构',
    metrics: examBriefingMetrics,
    takeaway: '用卷面观察作答要求。教学效果需要结合学生作答和复测来判断。',
  },
  {
    layout: 'table',
    section: '二、跨年真题对照',
    title: '同样写文学短评，三年怎样限定赏析角度？',
    headers: ['年份', '题面要求', '作答时怎样取证'],
    rows: literaryBriefingCases.map((item) => [
      `${item.year} 年${questionLabel(item.question)}`, item.choice, item.evidence,
    ]),
    takeaway: '表中三年均为 10 分、不少于 150 字。2023、2025 年短评单题分值仍待核。',
  },
  {
    layout: 'columns',
    section: '三、教材与真题对读',
    title: '《蒹葭》从教材讲到真题，学生要学会什么？',
    columns: poetryExample,
    takeaway: '《蒹葭》原篇入题。《三峡》还作为另一题的词义迁移提示。课堂可以用不同材料复检这两种能力。',
  },
  {
    layout: 'table',
    section: '四、备课组安排',
    title: '换一份材料，检查学生能否独立作答',
    headers: ['专题', '课堂怎么练', '怎样检查'],
    rows: teachingTopics.map((topic) => [topic.title, topic.classroom, topic.assessment]),
    takeaway: '会后用一页摘要回查教材与真题，留一份初稿和一份订正稿用于备课组讨论。',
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
    columns: poetryExample,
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

import { SITE } from './site';

interface TeachingTopic {
  id: string;
  title: string;
  aliases?: string[];
  summary: string;
  types: string[];
  units: string[];
  questions: { year: number; id: string }[];
  classroom: string;
  assessment: string;
}

export const teachingResearchHref = SITE.base + '/research/textbook-exam-teaching/';

export const teachingTopics: TeachingTopic[] = [
  {
    id: 'classical-transfer',
    title: '古诗文的课内迁移',
    summary: '《蒹葭》原篇入题，《三峡》作为课内提示。两种情况分别要求学生解释诗意、迁移词义。',
    types: ['poetry', 'classical-words'],
    units: ['7a-6', '8a-3', '8b-3'],
    questions: [{ year: 2026, id: '2' }, { year: 2026, id: '6' }],
    classroom: '由《蒹葭》换读《关雎》，再用一条陌生古文检验词义迁移。',
    assessment: '用景物或动作解释情感缘由。解释实词时，写出课内例句和新句的语境依据。',
  },
  {
    id: 'literary-evidence',
    title: '文学短评的文本取证',
    summary: '对读 2022、2024、2026 年短评题，比较自选点评与指定赏析角度的作答要求。',
    types: ['commentary'],
    units: ['7b-3', '8a-4', '9a-4'],
    questions: [{ year: 2022, id: '15-2' }, { year: 2024, id: '12-2' }, { year: 2026, id: '12-2' }],
    classroom: '就陌生片段写一段短评，为同一判断选择两处承担不同作用的细节。',
    assessment: '对照题干检查角度。逐一说明两处细节如何支持判断，再检查结论能否由证据推出。',
  },
  {
    id: 'visual-explanation',
    title: '图文说明的材料组织',
    summary: '对读龙形觥、长征二号 F 型运载火箭和口袋公园，比较实物、结构图与设施布局的说明顺序。',
    types: ['visual'],
    units: ['8a-5', '8b-5'],
    questions: [{ year: 2024, id: '15-2' }, { year: 2025, id: '15-2' }, { year: 2026, id: '15-2' }],
    classroom: '用同一张校园平面图分别写设施介绍和参观路线，让同伴据文复画或复走。',
    assessment: '设施介绍能还原方位与功能，路线稿能还原起点、转点与终点。数据和限制条件可回查。',
  },
  {
    id: 'argument-reasoning',
    title: '议论文的论据与推理',
    aliases: ['议论文推理', '议论文论据'],
    summary: '对读 2024—2026 年议论文题，区分梳理论证、选择论据和解释论据作用。',
    types: ['argument-structure', 'argument-evidence'],
    units: ['9a-2', '9a-3', '9a-5'],
    questions: [
      { year: 2024, id: '13' }, { year: 2024, id: '14' },
      { year: 2025, id: '13' }, { year: 2025, id: '14' },
      { year: 2026, id: '13' }, { year: 2026, id: '14' },
    ],
    classroom: '画出观点与理由的层级，再比较两条材料各能支持什么。',
    assessment: '解释论据为何相关，指出证据支持的范围，并据此修订判断。',
  },
  {
    id: 'book-episode-evidence',
    title: '整本书阅读的方法与情节取证',
    aliases: ['名著情节取证', '读书方法', '情节卡'],
    summary: '对读 2022 年理想主题、2024 年读开头与荐书、2026 年阅读分享，核对情节怎样回应任务。',
    types: ['books'],
    units: ['7a-3', '7a-6', '7b-3', '8a-2'],
    questions: [
      { year: 2022, id: '5' }, { year: 2024, id: '11-1' }, { year: 2024, id: '11-2' }, { year: 2026, id: '11' },
    ],
    classroom: '为一个名著情节制卡，再把同一情节写成主题分享和荐书语。',
    assessment: '同伴凭章回或篇名回找原文，核对处境、行动和解释是否相符。',
  },
  {
    id: 'essay-two-tracks',
    title: '大作文的审题立意与双轨写作',
    aliases: ['双轨作文', '双轨写作', '作文立意'],
    summary: '比较 2022 年应用文、2024 年漫画与话题、2026 年命题与材料作文的选材和语体要求。',
    types: ['essay'],
    units: ['7a-3', '7b-3', '8a-4', '8b-1', '8b-4', '9a-4', '9b-2', '9b-3', '9b-4'],
    questions: [{ year: 2022, id: '17' }, { year: 2024, id: '16' }, { year: 2026, id: '16' }],
    classroom: '同一件事分别拟命题作文和材料作文提纲，选一轨写作、互评和修改。',
    assessment: '逐项核对题面限制，用初稿和修改稿标出新增的细节或材料落点。',
  },
];

export function teachingTopicHref(topic: TeachingTopic) {
  return teachingResearchHref + '#' + topic.id;
}

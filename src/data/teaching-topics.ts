import { SITE } from './site';

interface TeachingTopic {
  id: string;
  title: string;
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
];

export function teachingTopicHref(topic: TeachingTopic) {
  return teachingResearchHref + '#' + topic.id;
}

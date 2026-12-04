import { volumeGrades } from './classics';
import { unitClassics } from './classics-notes';
import { SITE } from './site';
import volumes from './textbook-studies.json';

export const examBlocks = ['古典之美', '文学之约', '现实之思', '心灵之旅'] as const;
export const relevance = [
  ['direct', '原篇入题'],
  ['transfer', '核心迁移'],
  ['foundation', '素养奠基'],
] as const;
export type UnitKey = `${'7a' | '7b' | '8a' | '8b' | '9a' | '9b'}-${1 | 2 | 3 | 4 | 5 | 6}`;
type Track = { title: string; focus: string; units: UnitKey[]; writing?: UnitKey[] };
type Grade = { title: string; focus: string; tracks: Track[] };

export const textbookGrades: Grade[] = [
  { title: '卷一 · 初一', focus: '文白混编奠基', tracks: [
    { title: '古诗文默写底盘', focus: '所列单元贡献六年默写 38.3%。从意象定位原句，再核字形。', units: ['7a-1', '7b-2', '7b-5'] },
    { title: '写人记事与细节取证', focus: '从人物动作、称谓与选择提取证据，积累短评和叙事作文素材。', units: ['7a-2', '7a-3', '7a-4', '7b-1', '7b-3', '7b-4'] },
    { title: '观察、想象与信息筛选', focus: '把可观察的事实、合理推断和作者虚构分开。', units: ['7a-5', '7a-6', '7b-6'] },
  ] },
  { title: '卷二 · 初二', focus: '文体分化与文白分编', tracks: [
    { title: '实用与说明文体群', focus: '以新闻、说明、演讲和游记训练「现实之思」16 分信息阅读任务。', units: ['8a-1', '8a-5', '8b-2', '8b-4', '8b-5'] },
    { title: '四大独立古诗文重镇', focus: '练「古典之美」的释词、译句和联读，同时补查六年未考的《孟子》。', units: ['8a-3', '8a-6', '8b-3', '8b-6'] },
    { title: '传记、散文与民俗', focus: '从人物选择、视角和地方物象构建短评证据链。', units: ['8a-2', '8a-4', '8b-1'] },
  ] },
  { title: '卷三 · 初三', focus: '思辨与中考收官', tracks: [
    { title: '议论思辨与文艺评论', focus: '针对 Q13–14 共 10 分梳理论证，从作品取证积累 SOLO 审美词汇。', units: ['9a-2', '9a-5', '9b-4'] },
    { title: '现代诗与小说短评', focus: '在「文学之约」27 分中串联现代诗意象、小说叙事和文学短评。', units: ['9a-1', '9a-4', '9b-1', '9b-2'] },
    { title: '亭台山水与史传文言', focus: '巩固高频默写，比较记游、进谏和史传章法，按册核对版本。', units: ['9a-3', '9a-6', '9b-3', '9b-6'] },
    { title: '戏剧与写作收官', focus: '从台词和舞台冲突积累细节，贯穿全年议论、叙事、小小说与双轨作文。', units: ['9b-5'],
      writing: ['9a-1', '9a-2', '9a-3', '9a-4', '9a-5', '9a-6', '9b-1', '9b-2', '9b-3', '9b-4', '9b-5', '9b-6'] },
  ] },
];

const foundations = new Set<UnitKey>(['7a-2', '7a-6', '7b-3', '8a-2', '8b-1']);
const blockByUnit: Record<UnitKey, number[]> = {
  '7a-1': [0, 1], '7a-2': [1, 3], '7a-3': [1, 3], '7a-4': [1, 2], '7a-5': [1, 2], '7a-6': [1, 3],
  '7b-1': [0, 1], '7b-2': [0, 1], '7b-3': [1, 3], '7b-4': [0, 1], '7b-5': [0, 1], '7b-6': [0, 2],
  '8a-1': [2], '8a-2': [1], '8a-3': [0], '8a-4': [1, 3], '8a-5': [2], '8a-6': [0],
  '8b-1': [1, 3], '8b-2': [2], '8b-3': [0], '8b-4': [2, 3], '8b-5': [1, 2], '8b-6': [0, 2],
  '9a-1': [1], '9a-2': [2], '9a-3': [0], '9a-4': [1, 3], '9a-5': [2, 3], '9a-6': [0],
  '9b-1': [1], '9b-2': [1, 3], '9b-3': [0], '9b-4': [1, 2], '9b-5': [1, 3], '9b-6': [0],
};

export const reorgUnits = new Map(volumes.flatMap((volume) => volume.units.map((unit) => {
  const key = `${volume.id}-${unit.number}` as UnitKey;
  const direct = unit.relation === '原篇入题'
    ? { year: unit.year, question: unit.question }
    : unitClassics(volume.id, unit.number).flatMap(({ seen }) => seen).sort((a, b) => b.year - a.year)[0];
  const strength = direct ? 'direct' : foundations.has(key) ? 'foundation' : 'transfer';
  return [key, {
    ...unit, strength, direct, blocks: blockByUnit[key].map((index) => examBlocks[index]),
    strengthLabel: relevance.find(([id]) => id === strength)![1],
    volume: volume.id, label: `${volumeGrades[volume.id]} · 第${unit.number}单元`,
    href: `${SITE.base}/textbooks/volumes/${volume.id}/#unit-${unit.number}`,
  }] as const;
})));

export function validateReorg() {
  const units = textbookGrades.flatMap((grade, index) => {
    const keys = grade.tracks.flatMap((track) => track.units);
    if (keys.length !== 12 || keys.some((key) => !key.startsWith(String(7 + index)) || !reorgUnits.has(key))) {
      throw new Error(`教材重组与册次失配 ${grade.title}`);
    }
    return keys;
  });
  if (reorgUnits.size !== 36 || new Set(units).size !== reorgUnits.size) throw new Error('教材重组遗漏或重复单元');
}

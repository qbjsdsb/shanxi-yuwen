import entries from './curriculum-classics.json';
import { SITE } from './site';
import { dossiers } from './textbook-dossiers';

export const volumeGrades: Record<string, string> = {
  '7a': '七上',
  '7b': '七下',
  '8a': '八上',
  '8b': '八下',
  '9a': '九上',
  '9b': '九下',
};

export const classicsHref = SITE.base + '/research/classics/';
export const classics = entries;

// 教材合篇与课标编号的对照。分册用于区分同名组诗及不同版本。
const groupedLessons: Record<string, Record<string, number[]>> = {
  '7a': { '《古代诗歌四首》': [4, 9, 11, 37] },
  '7b': { '《古代诗歌五首》': [8, 14, 29, 33, 39] },
  '8a': { '《唐诗五首》': [10, 13, 20], '《诗词五首》': [5, 15, 21, 22, 32] },
  '8b': { '《唐诗三首》': [16, 19] },
  '9a': { '《诗词三首》': [12, 18, 31], '《出师表》与《诗词曲五首》': [48, 36, 38] },
  '9b': { '《词四首》': [27, 30, 35, 40], '《诗词曲五首》': [3, 17, 34, 36, 38] },
};

const lessonNames: Record<number, string[]> = {
  6: ['木兰诗'],
  41: ['论语十二章'],
  43: ['孟子三章', '鱼我所欲也'],
  44: ['北冥有鱼', '庄子二则'],
  45: ['虽有嘉肴', '礼记二则'],
  52: ['马说'],
};

export function lessonClassics(volumeId: string, lesson: string) {
  const numbers = groupedLessons[volumeId]?.[lesson];
  if (numbers) return classics.filter((entry) => numbers.includes(entry.number));

  const titles = Array.from(lesson.matchAll(/《([^》]+)》/g), ([, title]) => title.replace(/[〈〉]/g, ''));
  return classics.filter((entry) => {
    const names = lessonNames[entry.number] ?? [entry.title.split('（')[0]];
    return names.some((name) => titles.includes(name));
  });
}

export function classicAnchor(number: number) {
  return `classic-${number}`;
}

export function classicHref(number: number) {
  return classicsHref + '#' + classicAnchor(number);
}

export function classicVolumeLinks(number: number) {
  const entry = classics.find((item) => item.number === number);
  if (!entry) return [];

  const unitNames = ['一', '二', '三', '四', '五', '六'];
  return Object.entries(dossiers).flatMap(([volumeId, dossier]) => {
    const grade = volumeGrades[volumeId];
    const href = `${SITE.base}/textbooks/volumes/${volumeId}/`;
    const matches = dossier.units.flatMap((unit, index) =>
      unit.texts.some(([title]) => lessonClassics(volumeId, title).some((item) => item.number === number))
        ? [{ volumeId, label: `${grade} · 第${unitNames[index]}单元`, href: href + `#unit-${index + 1}` }]
        : [],
    );
    if (matches.length) return matches;
    return entry.grade.includes(grade) ? [{ volumeId, label: `${grade}（本册补查）`, href }] : [];
  });
}

export function classicStatusText(status: string) {
  return status === 'zero' ? '六年 0 出镜' : status === 'dictation' ? '仅默写/迁移' : '已考阅读/赏析';
}

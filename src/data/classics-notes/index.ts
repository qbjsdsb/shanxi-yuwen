import { classics, classicHref, classicStatusText, lessonClassics, volumeGrades } from '../classics';
import { dossiers } from '../textbook-dossiers';
import { SITE } from '../site';
import grade7 from './grade7';
import grade8 from './grade8';
import grade9 from './grade9';
import type { ClassicNote } from './types';

const extensions = [
  [61, '《世说新语》二则', '刘义庆组织编写', '文言文', ['7a-2']],
  [62, '诫子书', '诸葛亮', '文言文', ['7a-4']],
  [63, '狼', '蒲松龄', '文言文', ['7a-5']],
  [64, '《寓言四则》古文二则', '《吕氏春秋》《列子》', '文言文', ['7a-6']],
  [65, '孙权劝学', '《资治通鉴》', '文言文', ['7b-1']],
  [66, '卖油翁', '欧阳修', '文言文', ['7b-3']],
  [67, '活板', '沈括', '文言文', ['7b-6']],
  [68, '与朱元思书', '吴均', '文言文', ['8a-3']],
  [69, '愚公移山', '《列子》', '文言文', ['8a-6']],
  [70, '周亚夫军细柳', '司马迁', '文言文', ['8a-6']],
  [71, '核舟记', '魏学洢', '文言文', ['8b-3']],
  [72, '庄子与惠子游于濠梁之上', '《庄子》', '文言文', ['8b-6']],
  [73, '大道之行也', '《礼记》', '文言文', ['8b-6']],
  [74, '陈涉世家', '司马迁', '文言文', ['9a-6', '9b-6']],
  [75, '唐雎不辱使命', '《战国策》', '文言文', ['9b-3']],
  [76, '野望', '王绩', '古诗词', ['8a-3']],
  [77, '渡荆门送别', '李白', '古诗词', ['8a-3']],
  [78, '石壕吏', '杜甫', '古诗词', ['8b-6']],
] as const;

const notes = [...grade7, ...grade8, ...grade9];
const notesByNumber = new Map(notes.map((note) => [note.number, note]));
const extensionUnits = new Map<number, readonly string[]>(extensions.map(([id, , , , units]) => [id, units]));
const metadata = [
  ...classics,
  ...extensions.map(([number, title, author, genre, units]) => ({
    number, title, author, genre, grade: volumeGrades[units[0].slice(0, 2)],
    status: 'zero', seen: [], note: '',
  })),
];

export const classicNotes = metadata.map((item) => {
  const note = notesByNumber.get(item.number);
  if (!note) throw new Error(`古诗文精要缺少 #${item.number}`);
  const { number, ...fields } = note;
  const tested = item.seen.length > 0 || note.words.some((row) => row[4]) ||
    note.lines.some((row) => row[3]) || Boolean(note.memory?.[1]);
  const examStatus = tested && item.status === 'zero' ? 'tested' : item.status;
  return {
    ...item,
    ...fields,
    title: number === 43 ? '《孟子》四章' : item.title,
    tested,
    examStatus,
    examStatusLabel: examStatus === 'tested' ? '已考真题' : classicStatusText(examStatus),
  };
});

export type ClassicRecord = typeof classicNotes[number];
export const noteAnchor = (number: number) => `classic-note-${number}`;
export const noteHref = classicHref;
export const noteKeywords = (note: ClassicNote) => [
  note.theme, ...note.words.flat(), ...note.lines.flat(), note.transfer, note.technique, ...(note.memory ?? []),
].filter(Boolean).join(' ');

const unitNumbers = new Map(Object.entries(dossiers).flatMap(([volume, study]) => study.units.map((unit, index) => {
  const key = `${volume}-${index + 1}`;
  const ids = new Set(unit.texts.flatMap(([title]) => lessonClassics(volume, title).map(({ number }) => number)));
  for (const [number, units] of extensionUnits) {
    if (units.includes(key)) ids.add(number);
  }
  return [key, ids] as const;
})));

export function unitClassics(volume: string, unit: number) {
  const ids = unitNumbers.get(`${volume}-${unit}`);
  return classicNotes.filter(({ number }) => ids?.has(number));
}

export function noteVolumeLinks(number: number) {
  return [...unitNumbers].flatMap(([key, ids]) => {
    if (!ids.has(number)) return [];
    const [volume, unit] = key.split('-');
    const edition = key === '9a-6' ? '（修订版）' : volume === '9b' ? '（2018 版）' : '';
    return [{
      label: `${volumeGrades[volume]} · 第${unit}单元${edition}`,
      href: `${SITE.base}/textbooks/volumes/${volume}/#unit-${unit}-classic-note-${number}`,
    }];
  });
}

export function validateClassics() {
  if (notes.length !== 78 || notesByNumber.size !== 78 || classics.length !== 60 || extensions.length !== 18 ||
      classicNotes.filter((note) => note.genre === '文言文').length !== 35) {
    throw new Error('古诗文精要数量与课标、拓展配置不符');
  }
  for (const note of classicNotes) {
    const prose = note.genre === '文言文';
    const wordCount = note.words.length;
    const lineCount = note.lines.length;
    if (!note.theme.trim() || !note.transfer.trim() || wordCount < (prose ? 5 : 2) || wordCount > (prose ? 8 : 4) ||
        lineCount < 2 || lineCount > (prose ? 4 : 3) || (!prose && (!note.memory?.[0].trim() || !note.technique?.trim())) ||
        [...note.words, ...note.lines].some((row) => row.slice(0, 3).some((part) => !part?.trim()))) {
      throw new Error(`古诗文精要字段不全 #${note.number} ${note.title}`);
    }
  }
  for (const [id, units] of extensionUnits) {
    if (noteVolumeLinks(id).length !== units.length) throw new Error(`课内拓展册次失配 #${id}`);
  }
}

import { classics, classicHref, classicStatusText, lessonClassics, volumeGrades, type ClassicGenre } from '../classics';
import { annotatedClassic, validateClassicTexts } from '../classics-texts';
import { dossiers } from '../textbook-dossiers';
import { SITE } from '../site';
import { hasStar, textbookRole, volumeArchitecture, type TextRole } from '../textbook-architecture';
import { transferKeywords, validateTransfer } from '../textbook-transfer';
import grade7 from './grade7';
import grade8 from './grade8';
import grade9 from './grade9';
import { classicTopics } from './types';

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
const extensionLessons: Record<number, string> = {
  61: '《世说新语》二则', 64: '《寓言四则》', 72: '《〈庄子〉二则》', 73: '《〈礼记〉二则》',
  76: '《唐诗五首》', 77: '《唐诗五首》', 78: '《唐诗三首》',
};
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
  const genre = item.genre as ClassicGenre;
  const primaryGrade = number === 46 ? '六' : item.grade[0];
  const recitationVolumes = Object.entries(volumeArchitecture).flatMap(([volume, { recitation }]) =>
    recitation.flat().some((poem) => poem.number === number) ? [volume] : []);
  const tested = item.seen.length > 0 || note.words.some((row) => row[4]) ||
    note.lines.some((row) => row[3]) || Boolean(note.memory?.[1]);
  const examStatus = tested && item.status === 'zero' ? 'tested' : item.status;
  return {
    ...item,
    ...fields,
    grade: number === 26 ? '九年级 · 课标衔接' : item.grade,
    genre,
    primaryGrade,
    recitationVolumes,
    title: number === 43 ? '《孟子》四章' : item.title,
    tested,
    examStatus,
    examStatusLabel: examStatus === 'tested' ? '已考真题' : classicStatusText(examStatus),
  };
});

export type ClassicRecord = typeof classicNotes[number];
export const noteAnchor = (number: number) => `classic-note-${number}`;
export const noteHref = classicHref;
export const noteKeywords = (note: ClassicRecord) => [
  note.theme, note.topic, ...note.words.flat(), ...note.lines.flat(), transferKeywords(note.transfer), note.technique, ...(note.memory ?? []),
].filter(Boolean).join(' ');

export function lessonClassicNumbers(volume: string, unit: number, lesson: string) {
  const ids = lessonClassics(volume, lesson).map(({ number }) => number);
  for (const [number, title, , , units] of extensions) {
    if (units.some((key) => key === `${volume}-${unit}`) && lesson === (extensionLessons[number] ?? `《${title}》`)) ids.push(number);
  }
  return ids;
}

const unitRoles = new Map(Object.entries(dossiers).flatMap(([volume, study]) => study.units.map((unit, index) => {
  const key = `${volume}-${index + 1}`;
  const roles = new Map(unit.texts.flatMap(([lesson]) => {
    const titles = [...lesson.matchAll(/《([^》]+)》/g)].map(([, title]) => title);
    return lessonClassicNumbers(volume, index + 1, lesson).map((number) => {
      const title = classicNotes.find((entry) => entry.number === number)!.title.split('（')[0];
      const starredTitle = titles.find((name) => hasStar(volume, name) && (titles.length === 1 || name === title));
      return [number, {
        role: textbookRole(volume, index + 1, starredTitle ?? lesson),
        starred: Boolean(starredTitle),
      }] as const;
    });
  }));
  return [key, roles] as const;
})));

export function unitClassics(volume: string, unit: number) {
  const roles = unitRoles.get(`${volume}-${unit}`);
  return roles ? [...roles].map(([number, role]) => ({ ...classicNotes[number - 1], ...role })) : [];
}

export function classicRoles(number: number) {
  const roles: { label: string; role: TextRole; starred?: boolean }[] = [];
  for (const [key, records] of unitRoles) {
    const placement = records.get(number);
    const [volume, unit] = key.split('-');
    if (placement) roles.push({ label: `${volumeGrades[volume]} U${unit}`, ...placement });
  }
  for (const volume of classicNotes[number - 1].recitationVolumes) {
    roles.push({ label: volumeGrades[volume], role: 'recitation' });
  }
  return roles.length ? roles : [{ label: '', role: 'alignment' as const }];
}

export function noteVolumeLinks(number: number) {
  return [...unitRoles].flatMap(([key, ids]) => {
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
      classicNotes.some((note, index) => note.number !== index + 1)) {
    throw new Error('古诗文精要数量与课标、拓展配置不符');
  }
  validateClassicTexts(classicNotes.map(({ number }) => number));
  const expected = { 文言文: [10, 15, 9, 1], 古诗词: [12, 17, 14, 0] };
  for (const [genre, counts] of Object.entries(expected)) {
    const entries = classicNotes.filter((note) => note.genre === genre);
    if (['七', '八', '九', '六'].some((grade, index) => entries.filter((note) => note.primaryGrade === grade).length !== counts[index]) ||
        entries.filter((note) => note.number <= 60).length !== (genre === '文言文' ? 20 : 40)) {
      throw new Error(`古诗文分馆年级或范围数量失配 ${genre}`);
    }
  }
  let annotated = 0;
  for (const note of classicNotes) {
    const prose = note.genre === '文言文';
    const wordCount = note.words.length;
    const lineCount = note.lines.length;
    if (!note.theme.trim() || !note.transfer || !classicTopics[note.genre].some((topic) => topic === note.topic) ||
        wordCount < (prose ? 5 : 2) || wordCount > (prose ? 8 : 4) ||
        lineCount < 2 || lineCount > (prose ? 4 : 3) || (!prose && (!note.memory?.[0].trim() || !note.technique?.trim())) ||
        [...note.words, ...note.lines].some((row) => row.slice(0, 3).some((part) => !part?.trim()))) {
      throw new Error(`古诗文精要字段不全 #${note.number} ${note.title}`);
    }
    validateTransfer(note.transfer, note.title);
    const roles = classicRoles(note.number);
    if (roles.some(({ role }) => role === 'alignment') !== [26, 46].includes(note.number)) {
      throw new Error(`古诗文未匹配教材原生角色 #${note.number}`);
    }
    const { seen } = annotatedClassic(note.number, note.title, note.words);
    if (seen.size !== note.words.length) throw new Error(`古诗文原文重点词未定位 #${note.number}`);
    annotated += seen.size;
  }
  if (annotated !== 354) throw new Error(`古诗文原文重点词数量应为 354，实际 ${annotated}`);
  for (const [id, units] of extensionUnits) {
    if (noteVolumeLinks(id).length !== units.length) throw new Error(`课内拓展册次失配 #${id}`);
  }
}

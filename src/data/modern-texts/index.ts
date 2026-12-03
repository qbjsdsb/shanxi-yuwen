import { dossiers } from '../textbook-dossiers';
import { lessonClassics } from '../classics';
import { SITE } from '../site';
import { g7a, g7b } from './grade7';
import { g8a, g8b } from './grade8';
import { g9a, g9b } from './grade9';
import { modernAnchor, type ModernVolume } from './types';

export const modernVolumes: Record<string, ModernVolume> = { '7a': g7a, '7b': g7b, '8a': g8a, '8b': g8b, '9a': g9a, '9b': g9b };
export const unitModernNotes = (volume: string, unit: number) => modernVolumes[volume][unit - 1];
export const modernHref = (volume: string, unit: number, position: number) =>
  `${SITE.base}/textbooks/volumes/${volume}/#${modernAnchor(unit, position)}`;

const splitLessons: Record<string, string[]> = {
  '《散文诗二首》': ['金色花', '荷叶·母亲'],
  '《寓言四则》': ['赫耳墨斯和雕像者', '蚊子和狮子'],
  '《外国诗二首》': ['假如生活欺骗了你', '未选择的路'],
  '《消息二则》《首届诺贝尔奖颁发》': ['我三十万大军胜利南渡长江', '人民解放军百万大军横渡长江', '首届诺贝尔奖颁发'],
  '《散文二篇》': ['永久的生命', '我为什么而活着'],
  '《阿西莫夫短文两篇》': ['恐龙无处不有', '被压扁的沙子'],
  '《短诗五首》': ['月夜', '萧红墓畔口占', '断章', '风雨吟', '统一'],
};

const proseOnly = new Set([
  '《世说新语》二则', '《诫子书》', '《狼》', '《孙权劝学》', '《卖油翁》', '《活板》', '《与朱元思书》',
  '《愚公移山》', '《周亚夫军细柳》', '《核舟记》', '《陈涉世家》', '《唐雎不辱使命》',
]);

function modernTitles(volume: string, title: string) {
  if (splitLessons[title]) return splitLessons[title];
  if (proseOnly.has(title) || lessonClassics(volume, title).length) return [];
  return Array.from(title.matchAll(/《([^》]+)》/g), ([, name]) => name);
}

export function validateModernTexts() {
  for (const [volume, dossier] of Object.entries(dossiers)) {
    const notes = modernVolumes[volume];
    if (notes?.length !== dossier.units.length) throw new Error(`现代文单元缺少册次 ${volume}`);
    dossier.units.forEach((unit, index) => {
      const expected = unit.texts.flatMap(([title]) => modernTitles(volume, title)).sort();
      const actual = notes[index].map(([title]) => title).sort();
      if (actual.join('|') !== expected.join('|') || notes[index].some((note) => note.some((field) => !field.trim()))) {
        throw new Error(`现代文精要失配 ${volume}-${index + 1}：${actual.join('、')} / ${expected.join('、')}`);
      }
    });
  }
}

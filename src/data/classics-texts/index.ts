import grade7 from './grade7';
import grade8 from './grade8';
import grade9 from './grade9';

const texts = [...grade7, ...grade8, ...grade9];
export const classicTexts = new Map(texts.map((entry) => [entry.number, entry]));

export function classicOriginal(number: number) {
  const entry = classicTexts.get(number);
  if (!entry) throw new Error(`缺少古诗文原文 #${number}`);
  return [entry.preface, ...entry.sections.flatMap(({ title, text }) => [title, text])].filter(Boolean).join('\n');
}

export function validateClassicTexts(numbers: number[]) {
  if (numbers.length !== 78 || new Set(numbers).size !== 78 || texts.length !== 78 || classicTexts.size !== 78) {
    throw new Error('古诗文原文数量应为 78 篇');
  }
  const sectionCounts: Record<number, number> = { 41: 12, 43: 4, 61: 2, 64: 2 };
  for (const number of numbers) {
    const entry = classicTexts.get(number);
    const expected = sectionCounts[number] ?? 1;
    if (!entry || entry.sections.length !== expected || entry.sections.some(({ title, text }) =>
      (expected > 1 && !title?.trim()) || !text.trim())) {
      throw new Error(`古诗文原文缺篇或缺节 #${number}`);
    }
  }

  const proofing: [number, string[], string[]][] = [
    [4, ['山岛竦峙', '星汉灿烂'], ['山岛耸峙', '星汉灿然']],
    [5, ['悠然见南山'], ['悠然望南山']],
    [9, ['海日生残夜'], ['海日升残夜']],
    [29, ['自缘身在最高层'], ['只缘身在最高层']],
    [43, ['富贵不能淫', '天将降大任于是人也'], ['天将降大任于斯人也']],
    [45, ['虽有嘉肴'], ['虽有佳肴']],
    [46, ['志在太山'], ['志在泰山']],
    [47, ['能谤议于市朝'], ['能谤议于市潮']],
    [55, ['霪雨霏霏', '日星隐耀'], ['淫雨霏霏', '日星隐曜']],
    [59, ['余幼时即嗜学', '盖余之勤且艰若此', '今诸生学于太学', '岂知予者哉'], []],
    [75, ['今吾以十倍之地，请广于君'], ['请广于群']],
  ];
  for (const [number, required, rejected] of proofing) {
    const original = classicOriginal(number);
    if (required.some((word) => !original.includes(word)) || rejected.some((word) => original.includes(word))) {
      throw new Error(`古诗文校勘字词不符 #${number}`);
    }
  }
  if (!classicTexts.get(31)?.edition?.includes('词人（苏轼）')) throw new Error('《水调歌头》题注不符');
}

type HighlightWords = readonly (readonly [string, string, ...unknown[]])[];

function annotateOriginal(body: string, words: HighlightWords, seen: Set<number>) {
  const spans = words.flatMap(([term, context], index) => {
    if (seen.has(index)) return [];
    const contextStart = body.indexOf(context);
    const offset = context.indexOf(term);
    return contextStart < 0 || offset < 0 ? [] : [{ start: contextStart + offset, term, index }];
  }).sort((a, b) => a.start - b.start || b.term.length - a.term.length);
  const parts: { value: string; word?: number }[] = [];
  let cursor = 0;
  for (const { start, term, index } of spans) {
    if (start < cursor) continue;
    parts.push({ value: body.slice(cursor, start) }, { value: term, word: index });
    seen.add(index);
    cursor = start + term.length;
  }
  parts.push({ value: body.slice(cursor) });
  return parts;
}

export function annotatedClassic(number: number, title: string, words: HighlightWords) {
  const original = classicTexts.get(number)!;
  const seen = new Set<number>();
  const annotatedTitle = words.some(([, context]) => context === title) ? annotateOriginal(title, words, seen) : undefined;
  const sections = original.sections.map((section) => ({
    title: section.title,
    lines: section.text.split('\n').map((line) => annotateOriginal(line, words, seen)),
  }));
  return { annotatedTitle, sections, seen };
}

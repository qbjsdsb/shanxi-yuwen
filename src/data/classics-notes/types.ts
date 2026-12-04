import type { ExamReference, TextTransfer } from '../textbook-transfer';
export type { ExamReference } from '../textbook-transfer';
export const classicTopics = {
  文言文: ['写景游记', '说理治学', '史传劝谏', '托物技艺'],
  古诗词: ['山水田园', '边塞报国', '思乡送别', '怀古咏史', '豁达民生'],
} as const;
type ClassicTopic = (typeof classicTopics)[keyof typeof classicTopics][number];
export type WordKind = '实词' | '通假' | '活用' | '古今异义' | '一词多义' | '虚词';

export type ClassicWord = [
  term: string, context: string, meaning: string, kind: WordKind | '炼字' | '典故', exam?: ExamReference,
];
export type ClassicLine = [
  original: string, translation: string, note: string, exam?: ExamReference,
];
export interface ClassicNote {
  number: number;
  theme: string;
  words: ClassicWord[];
  lines: ClassicLine[];
  topic: ClassicTopic;
  transfer: TextTransfer;
  technique?: string;
  memory?: [warning: string, exam?: ExamReference];
}

export const entry = (
  number: number, theme: string, words: ClassicWord[], lines: ClassicLine[],
  study: Pick<ClassicNote, 'topic' | 'transfer'>, memory?: ClassicNote['memory'], technique?: string,
): ClassicNote => ({ number, theme, words, lines, ...study, memory, technique });

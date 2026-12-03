export type ExamReference = `${2021 | 2022 | 2023 | 2024 | 2025 | 2026}:${string}`;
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
  transfer: string;
  technique?: string;
  memory?: [warning: string, exam?: ExamReference];
}

export const entry = (
  number: number, theme: string, words: ClassicWord[], lines: ClassicLine[],
  transfer: string, memory?: ClassicNote['memory'], technique?: string,
): ClassicNote => ({ number, theme, words, lines, transfer, memory, technique });

import { examPapers, examTypeById, questionHref, questionLabel, type ExamQuestion } from './exam-research';

export type ExamReference = `${2021 | 2022 | 2023 | 2024 | 2025 | 2026}:${string}`;
export type TextTransfer = { exam: string; action: string; pitfall: string; refs: readonly ExamReference[] };

const questions = new Map<string, { year: number; item: ExamQuestion; block?: string }>(examPapers.flatMap(({ year, items, sections }) => items.map((item) => {
  const major = Number(item.id.split('-')[0]);
  const block = sections.find(({ from, to }) => major >= from && major <= to)?.name;
  return [`${year}:${item.id}`, { year, item, block }] as const;
})));

const historicalBlocks: Record<string, string> = {
  calligraphy: '古典之美', dictation: '古典之美', poetry: '古典之美',
  'classical-words': '古典之美', translation: '古典之美', 'classical-comparison': '古典之美', 'classical-reading': '古典之美',
  language: '文学之约', books: '文学之约', 'narrative-evidence': '文学之约', commentary: '文学之约',
  'context-expression': '文学之约', information: '现实之思', visual: '现实之思', speech: '现实之思',
  'argument-response': '现实之思', proposal: '现实之思', essay: '心灵之旅',
};

export function transferReference(ref: string) {
  const question = questions.get(ref);
  if (!question?.block || question.item.score === undefined) throw new Error(`迁移例题题号、板块或分值未核 ${ref}`);
  const { year, item, block } = question;
  const label = `${year} 年 ${questionLabel(item.id)}`;
  const alignment = year < 2024 ? `${historicalBlocks[item.type]}（原卷 ${block}）` : block;
  return {
    block,
    label,
    title: item.title,
    href: questionHref(year, item.id),
    exam: `${alignment} · ${examTypeById.get(item.type)?.title ?? item.title} · ${label}（${item.score} 分）`,
  };
}

export function transfer(refs: readonly ExamReference[], action: string, pitfall: string): TextTransfer {
  const exam = refs.map((ref) => transferReference(ref).exam).join('；');
  return { exam, action, pitfall, refs };
}

export function validateTransfer(item: TextTransfer, label: string) {
  const { exam, action, pitfall, refs } = item;
  const actionLength = [...action.trim()].length;
  const pitfallLength = [...pitfall.trim()].length;
  if (actionLength < 40 || actionLength > 85 || pitfallLength < 30 || pitfallLength > 65 ||
      refs.length < 1 || refs.length > 2 || new Set(refs).size !== refs.length ||
      exam !== refs.map((ref) => transferReference(ref).exam).join('；')) {
    throw new Error(`课文迁移格式不符 ${label}（动作 ${actionLength} 字，避坑 ${pitfallLength} 字）`);
  }
}

export const transferKeywords = ({ exam, action, pitfall }: TextTransfer) => `${exam} ${action} ${pitfall}`;

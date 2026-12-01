import questions from './exam-papers.json';
import types from './exam-types.json';
import resources from './resources.json';
import { SITE } from './site';
import { questionSolution, type QuestionSolution } from './exam-solutions';

export interface ExamQuestion {
  id: string;
  type: string;
  title: string;
  focus: string;
  score?: number;
  scoreNote?: string;
}

export interface ExamSection {
  name: string;
  score: number;
  from: number;
  to: number;
}

export interface ExamPaper {
  year: number;
  source: string;
  sections: ExamSection[];
  items: ExamQuestion[];
}

export type { QuestionSolution };
export { questionSolution };

export const examPapers: ExamPaper[] = questions;
export const examTypes = types;
export const examTypeById = new Map(examTypes.map((type) => [type.id, type]));
export const examQuestionCount = examPapers.reduce((count, paper) => count + paper.items.length, 0);
export const examMajorQuestionCount = examPapers.reduce((count, paper) => {
  const uniqueMajor = new Set(paper.items.map((item) => item.id.split('-')[0]));
  return count + uniqueMajor.size;
}, 0);
export const examVerifiedScoreCount = examPapers.reduce(
  (count, paper) => count + paper.items.filter((item) => item.score !== undefined).length,
  0
);
export const examPendingScoreCount = examQuestionCount - examVerifiedScoreCount;

export function paperHref(year: number): string {
  return SITE.base + '/exams/papers/' + year + '/';
}

export function questionHref(year: number, id: string): string {
  return paperHref(year) + '#q-' + id;
}

export function typeHref(id: string): string {
  return SITE.base + '/exams/types/' + id + '/';
}

export function questionLabel(id: string): string {
  const [number, part] = id.split('-');
  return '第 ' + number + ' 题' + (part ? '（' + part + '）' : '');
}

export function questionScoreText(item: ExamQuestion): string {
  if (item.score !== undefined) return `${item.score} 分`;
  return item.scoreNote ? `分值待核（${item.scoreNote}）` : '分值待核';
}

export function sectionItems(paper: ExamPaper, section: ExamSection): ExamQuestion[] {
  return paper.items.filter((item) => {
    const number = Number(item.id.split('-')[0]);
    return number >= section.from && number <= section.to;
  });
}

export function sourceFile(year: number) {
  return resources.files.find((file) => file.category === 'rawExams'
    && file.ext === 'PDF'
    && file.name.startsWith(String(year))
    && (file.name.includes('空白') || file.name.includes('含答案')));
}

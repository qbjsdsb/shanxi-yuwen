import type { APIRoute } from 'astro';
import {
  examPapers,
  examTypeById,
  questionHref,
  questionLabel,
  questionSolution,
} from '../../data/exam-research';

export interface QuestionIndexEntry {
  y: number;
  id: string;
  m: number;
  p: string;
  lbl: string;
  t: string;
  tp: string;
  sec: string;
  sc: string;
  sv: boolean;
  u: string;
  sn: string;
  kw: string;
}

export const GET: APIRoute = () => {
  const entries: QuestionIndexEntry[] = [];
  const sortedPapers = [...examPapers].sort((a, b) => b.year - a.year);

  for (const paper of sortedPapers) {
    for (const item of paper.items) {
      const [majorStr, part = ''] = item.id.split('-');
      const major = Number(majorStr);
      const section =
        paper.sections.find((sec) => major >= sec.from && major <= sec.to)?.name || '';
      const typeTitle = examTypeById.get(item.type)?.title || item.type;
      const sol = questionSolution(paper.year, item.id);
      const kwParts = [
        item.scoreNote || '',
        sol?.answer || '',
        sol?.evidence || '',
        sol?.note || '',
      ];
      const kw = kwParts
        .filter(Boolean)
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();

      entries.push({
        y: paper.year,
        id: item.id,
        m: major,
        p: part,
        lbl: questionLabel(item.id),
        t: item.title,
        tp: typeTitle,
        sec: section,
        sc: item.score !== undefined ? `${item.score} 分` : '分值待核',
        sv: item.score !== undefined,
        u: questionHref(paper.year, item.id),
        sn: item.focus,
        kw,
      });
    }
  }

  return new Response(JSON.stringify(entries), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
};

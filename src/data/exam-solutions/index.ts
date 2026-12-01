import y2021 from './2021';
import y2022 from './2022';
import y2023 from './2023';
import y2024 from './2024';
import y2025 from './2025';
import y2026 from './2026';
import type { Solutions } from './types';

export type { Solutions };

export const examSolutionsByYear: Record<number, Solutions> = {
  2021: y2021,
  2022: y2022,
  2023: y2023,
  2024: y2024,
  2025: y2025,
  2026: y2026,
};

export interface QuestionSolution {
  answer: string;
  evidence: string;
  note?: string;
}

export function questionSolution(year: number, id: string): QuestionSolution | undefined {
  const tuple = examSolutionsByYear[year]?.[id];
  if (!tuple) return undefined;
  return { answer: tuple[0], evidence: tuple[1], note: tuple[2] };
}

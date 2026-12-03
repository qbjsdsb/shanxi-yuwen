export interface ClassicSection {
  title?: string;
  text: string;
}

export interface ClassicText {
  number: number;
  sections: ClassicSection[];
  preface?: string;
  edition?: string;
}

export function text(number: number, body: string | [string, string][], options: Pick<ClassicText, 'preface' | 'edition'> = {}): ClassicText {
  return {
    number,
    sections: typeof body === 'string' ? [{ text: body }] : body.map(([title, text]) => ({ title, text })),
    ...options,
  };
}

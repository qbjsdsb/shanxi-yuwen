export interface UnitStudy {
  question: string;
  texts: [title: string, reading: string][];
  steps: string[];
  writing: [topic: string, assignment: string];
  assessment: [commonError: string, success: string];
  references?: string[];
}

export interface VolumeStudy {
  edition: string;
  sequence: string;
  reading: string;
  writing: string;
  books: [title: string, plan: string][];
  research: [reference: string, application: string][];
  units: UnitStudy[];
}

export type ModernNote = [
  title: string,
  theme: string,
  method: string,
  details: string,
  vocabulary: string,
  transfer: string,
];

export type ModernVolume = ModernNote[][];

export const modernAnchor = (unit: number, position: number) => `modern-${unit}-${position + 1}`;

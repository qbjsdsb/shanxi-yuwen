import type { TextTransfer } from '../textbook-transfer';

export type ModernNote = [
  title: string,
  theme: string,
  method: string,
  details: string,
  vocabulary: string,
  transfer: TextTransfer,
];

export type ModernVolume = ModernNote[][];

export const modernAnchor = (unit: number, position: number) => `modern-${unit}-${position + 1}`;

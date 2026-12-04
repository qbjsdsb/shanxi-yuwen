import type { APIRoute } from 'astro';
import volumes from '../../data/textbook-studies.json';
import { dossiers } from '../../data/textbook-dossiers';
import { SITE } from '../../data/site';
import { volumeGrades } from '../../data/classics';
import { noteKeywords, unitClassics } from '../../data/classics-notes';
import { unitModernNotes } from '../../data/modern-texts';
import { textbookGrades } from '../../data/textbook-reorg';
import { arrangement, chapterArchitecture, volumeArchitecture } from '../../data/textbook-architecture';
import { transferKeywords } from '../../data/textbook-transfer';

export interface UnitIndexEntry {
  vid: string;
  vol: string;
  sh: string;
  n: number;
  t: string;
  w: string;
  tx: string[];
  sn: string;
  u: string;
  kw: string;
}

export const GET: APIRoute = () => {
  const entries: UnitIndexEntry[] = [];

  for (const volume of volumes) {
    const study = dossiers[volume.id as keyof typeof dossiers];
    const sh = volumeGrades[volume.id] || volume.title;
    const { revision, bridge, language, exam, milestone } = volumeArchitecture[volume.id];

    for (const unit of volume.units) {
      const detail = study.units[unit.number - 1];
      const textTitles = detail
        ? detail.texts.map(([title]) => title)
        : unit.texts.split(/(?=《)/).filter(Boolean);
      const key = `${volume.id}-${unit.number}`;
      const modern = unitModernNotes(volume.id, unit.number);
      const classics = unitClassics(volume.id, unit.number);
      const grade = textbookGrades.find(({ tracks }) => tracks.some(({ units }) => units.some((id) => id === key)));
      const track = grade?.tracks.find(({ units }) => units.some((id) => id === key));
      const { skill, chapterBridge, internalLinks } = chapterArchitecture(volume.id, unit.number);
      const kwParts = [
        grade?.title, track?.title,
        skill, chapterBridge, internalLinks, revision, ...bridge, language, exam, milestone,
        ...arrangement.flat(),
        ...modern.map(([title, theme, method, details, vocabulary, transfer]) =>
          [title, theme, method, details, vocabulary, transferKeywords(transfer)].join(' ')),
        ...classics.map((note) => [note.title, note.genre, noteKeywords(note)].join(' ')),
        unit.texts,
        detail ? detail.texts.map(([, reading]) => reading).join(' ') : '',
        detail?.writing?.[1] || '',
        unit.method,
      ];

      entries.push({
        vid: volume.id,
        vol: volume.title,
        sh,
        n: unit.number,
        t: unit.title,
        w: detail?.writing?.[0] || '',
        tx: [...new Set([...textTitles, ...modern.map(([title]) => `《${title}》`), ...classics.map(({ title }) => title)])],
        sn: detail?.question || unit.method,
        u: `${SITE.base}/textbooks/volumes/${volume.id}/#unit-${unit.number}`,
        kw: kwParts.filter(Boolean).join(' ').replace(/\s+/g, ' ').trim(),
      });
    }
  }

  return new Response(JSON.stringify(entries), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
};

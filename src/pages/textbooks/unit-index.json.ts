import type { APIRoute } from 'astro';
import volumes from '../../data/textbook-studies.json';
import { dossiers } from '../../data/textbook-dossiers';
import { SITE } from '../../data/site';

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

const shortMap: Record<string, string> = {
  '7a': '七上',
  '7b': '七下',
  '8a': '八上',
  '8b': '八下',
  '9a': '九上',
  '9b': '九下',
};

export const GET: APIRoute = () => {
  const entries: UnitIndexEntry[] = [];

  for (const volume of volumes) {
    const study = dossiers[volume.id as keyof typeof dossiers];
    const sh = shortMap[volume.id] || volume.title;

    for (const unit of volume.units) {
      const detail = study.units[unit.number - 1];
      const textTitles = detail
        ? detail.texts.map(([title]) => title)
        : unit.texts.split(/(?=《)/).filter(Boolean);
      const kwParts = [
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
        tx: textTitles,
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

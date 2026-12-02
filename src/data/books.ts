import { SITE } from './site';
import { volumeGrades } from './classics';
import { dossiers } from './textbook-dossiers';

export const booksRadarHref = SITE.base + '/research/#books-radar';

export function bookAnchor(title: string) {
  return 'book-' + title.replace(/[《》]/g, '');
}

export function bookHref(title: string) {
  return SITE.base + '/research/#' + encodeURIComponent(bookAnchor(title));
}

export function bookVolumeLinks(title: string) {
  return Object.entries(dossiers).flatMap(([volumeId, dossier]) =>
    dossier.books.some(([book]) => book === title)
      ? [{
          volumeId,
          label: volumeGrades[volumeId],
          href: `${SITE.base}/textbooks/volumes/${volumeId}/#${encodeURIComponent(bookAnchor(title))}`,
        }]
      : [],
  );
}

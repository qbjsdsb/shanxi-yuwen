import { SITE } from './site';

export const booksRadarHref = SITE.base + '/research/#books-radar';

export function bookAnchor(title: string) {
  return 'book-' + title.replace(/[《》]/g, '');
}

export function bookHref(title: string) {
  return SITE.base + '/research/#' + encodeURIComponent(bookAnchor(title));
}

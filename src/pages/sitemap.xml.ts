import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { SITE } from '../data/site';
import { examPapers, examTypes } from '../data/exam-research';
import volumes from '../data/textbook-studies.json';

export const GET: APIRoute = async () => {
  const [exams, research, lessons] = await Promise.all([
    getCollection('exams'),
    getCollection('research'),
    getCollection('lessons'),
  ]);

  const routes = [
    '/',
    '/textbooks/',
    ...volumes.map((v) => `/textbooks/volumes/${v.id}/`),
    '/exams/',
    ...examPapers.map((p) => `/exams/papers/${p.year}/`),
    ...examTypes.map((t) => `/exams/types/${t.id}/`),
    ...exams.map((e) => `/exams/${e.id}/`),
    '/research/',
    '/research/classics/',
    ...research.map((r) => `/research/${r.id}/`),
    '/lessons/',
    ...lessons
      .filter((l) => l.id === 'g7a-yeyujibei-research')
      .map((l) => `/lessons/${l.id}/`),
    '/briefings/',
    '/downloads/',
  ];

  const uniqueRoutes = [...new Set(routes)];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${uniqueRoutes
  .map(
    (route) => `  <url>
    <loc>${SITE.origin}${SITE.base}${route}</loc>
    <lastmod>${SITE.updatedAt}</lastmod>
  </url>`
  )
  .join('\n')}
</urlset>
`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
};

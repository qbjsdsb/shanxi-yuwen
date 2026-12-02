import type { APIRoute } from 'astro';
import books from '../../data/books-12.json';
import { bookHref } from '../../data/books';
import { classicHref, classics, classicStatusText } from '../../data/classics';
import { examTypes, typeHref } from '../../data/exam-research';
import { teachingTopicHref, teachingTopics } from '../../data/teaching-topics';

const typeAliases: Record<string, string[]> = {
  books: ['名著阅读', '名著'],
  essay: ['大作文', '作文审题', '材料作文'],
};

export const GET: APIRoute = () => {
  const entries = [
    ...classics.map((entry) => ({
      title: entry.title,
      category: '课标古诗文',
      summary: `${entry.author} · ${entry.grade} · ${classicStatusText(entry.status)}`,
      aliases: entry.number === 52 ? ['马说'] : [],
      url: classicHref(entry.number),
    })),
    ...books.map((book) => ({
      title: book.title,
      category: '整本书',
      summary: `${book.grade} · ${book.method}`,
      aliases: [],
      url: bookHref(book.title),
    })),
    ...examTypes.map((type) => ({
      title: type.title,
      category: '真题题型',
      summary: type.recognize,
      aliases: typeAliases[type.id] ?? [],
      url: typeHref(type.id),
    })),
    ...teachingTopics.map((topic) => ({
      title: topic.title,
      category: '教研对读',
      summary: topic.summary,
      aliases: topic.aliases ?? [],
      url: teachingTopicHref(topic),
    })),
  ];

  return new Response(JSON.stringify(entries), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};

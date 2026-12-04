import type { APIRoute } from 'astro';
import books from '../../data/books-12.json';
import { bookHref } from '../../data/books';
import { volumeGrades } from '../../data/classics';
import { classicOriginal } from '../../data/classics-texts';
import { classicNotes, noteHref, noteKeywords } from '../../data/classics-notes';
import { languageGroups, languageHref, modernIndex, particles, realWords, themeHref, themes, wordHref } from '../../data/exam-toolkit';
import { modernHref } from '../../data/modern-texts';
import { examTypes, typeHref } from '../../data/exam-research';
import { teachingTopicHref, teachingTopics } from '../../data/teaching-topics';
import { arrangement, chapterArchitecture, textbooksHref, unitSectionHref, volumeArchitecture, volumeSectionHref } from '../../data/textbook-architecture';
import { transferKeywords } from '../../data/textbook-transfer';
import { dossiers } from '../../data/textbook-dossiers';
import volumes from '../../data/textbook-studies.json';

const typeAliases: Record<string, string[]> = {
  books: ['名著阅读', '名著'],
  essay: ['大作文', '作文审题', '材料作文'],
};

export const GET: APIRoute = () => {
  const entries = [
    {
      title: '三年编排总论', category: '教材编排', summary: arrangement[0][1],
      aliases: arrangement.map(([title]) => title), keywords: arrangement.flat().join(' '), url: textbooksHref + '#arrangement',
    },
    ...volumes.flatMap(({ id, title, units }) => {
      const { revision, bridge, language, exam, milestone, rubrics } = volumeArchitecture[id];
      return [{
        title: title + '编排与跨册衔接', category: '教材编排', summary: dossiers[id].sequence,
        aliases: [volumeGrades[id], milestone], keywords: [revision, ...bridge, language, exam, ...rubrics].join(' '),
        url: volumeSectionHref(id),
      }, ...units.map(({ number, title: unitTitle }) => {
        const { skill, chapterBridge, internalLinks } = chapterArchitecture(id, number);
        return {
          title: `${volumeGrades[id]} · 第${number}单元 · ${unitTitle}`, category: '教材编排', summary: chapterBridge,
          aliases: [skill], keywords: internalLinks, url: unitSectionHref(id, number),
        };
      })];
    }),
    ...[...realWords, ...particles].map(([term, usages, method]) => ({
      title: term,
      category: '文言多义词',
      summary: method,
      aliases: [`${term}的意思`, `${term}一词多义`],
      keywords: usages.flatMap(([, line, meaning]) => [line, meaning]).join(' '),
      url: wordHref(term),
    })),
    ...themes.map(({ id, title, guide }) => ({
      title, category: '跨文本母题', summary: guide, aliases: [], url: themeHref(id),
    })),
    ...languageGroups.flatMap(({ id, title, cards }) => cards.map(([topic, examples, guide, application], index) => ({
      title: topic, category: '语法 · 修辞 · 逻辑', summary: guide, aliases: [title],
      keywords: `${examples} ${application}`, url: languageHref(`${id}-${index + 1}`),
    }))),
    ...classicNotes.map((note) => ({
      title: note.title,
      category: note.genre,
      summary: note.theme,
      aliases: note.words.map(([word]) => word),
      keywords: `${classicOriginal(note.number)} ${noteKeywords(note)}`,
      url: noteHref(note.number),
    })),
    ...modernIndex.map(({ note: [title, theme, method, details, vocabulary, transfer], volume, unit, position }) => ({
      title, category: '现代文精要', summary: `${volumeGrades[volume]} · ${theme}`,
      aliases: vocabulary.replace(/（[^）]+）/g, '').split('、'),
      keywords: [theme, method, details, vocabulary, transferKeywords(transfer)].join(' '),
      url: modernHref(volume, unit, position),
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

import { getCollection, type CollectionEntry } from 'astro:content';

export async function lessonGroups() {
  const lessons = (await getCollection('lessons')).sort((a, b) => a.data.order - b.data.order);
  const groups = new Map<string, CollectionEntry<'lessons'>[]>();
  for (const lesson of lessons) {
    const key = lesson.data.grade + '\n' + lesson.data.textName;
    const members = groups.get(key) ?? [];
    members.push(lesson);
    groups.set(key, members);
  }
  return [...groups.values()];
}

export function lessonAnchor(entry: CollectionEntry<'lessons'>) {
  return 'lesson-' + entry.id;
}

import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const research = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/research' }),
  schema: z.object({
    title: z.string(),
    subtitle: z.string().optional(),
    category: z.enum(['考情全景', '真题档案', '命题研究', '勘误审计', '学科专题']),
    yearRange: z.string().default('2021–2026'),
    summary: z.string(),
    publishedAt: z.string(),
    updatedAt: z.string(),
    order: z.number().default(10),
    featured: z.boolean().default(false),
    tags: z.array(z.string()).default([]),
    driveFileKey: z.string().optional(),
  }),
});

const lessons = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/lessons' }),
  schema: z.object({
    title: z.string(),
    textName: z.string(),
    author: z.string().optional(),
    grade: z.enum(['七上', '七下', '八上', '八下', '九上', '九下', '中考专题']),
    unit: z.string().optional(),
    genre: z.enum(['古诗词', '文言文', '现代散文', '小说', '议论文', '说明文', '整本书', '写作', '综合实践']),
    lessonType: z.enum(['教研全案', '教学设计', '无生试讲', '课堂实录', '专题精讲']),
    duration: z.string().optional(),
    examLink: z.string().optional(),
    summary: z.string(),
    publishedAt: z.string(),
    updatedAt: z.string(),
    order: z.number().default(10),
    tags: z.array(z.string()).default([]),
    driveFileKey: z.string().optional(),
  }),
});

const exams = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/exams' }),
  schema: z.object({
    title: z.string(),
    subtitle: z.string().optional(),
    examYear: z.string(),
    examType: z.enum(['原创示范卷', '真题精析', '百校联考', '同步统考']),
    totalScore: z.number().default(120),
    duration: z.string().default('150分钟'),
    theme: z.string().optional(),
    summary: z.string(),
    publishedAt: z.string(),
    updatedAt: z.string(),
    order: z.number().default(10),
    tags: z.array(z.string()).default([]),
  }),
});

const textbooks = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/textbooks' }),
  schema: z.object({
    title: z.string(),
    subtitle: z.string().optional(),
    scope: z.string(),
    edition: z.string().default('2024–2026新课标修订版'),
    summary: z.string(),
    publishedAt: z.string(),
    updatedAt: z.string(),
    order: z.number().default(10),
    tags: z.array(z.string()).default([]),
  }),
});

export const collections = { research, lessons, exams, textbooks };

import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const chapters = defineCollection({
  loader: glob({ base: './src/content/chapters', pattern: '**/*.md' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    order: z.number().int().nonnegative(),
    cover: z.string().optional(), // jesli puste, okladka to pierwsze zdjecie w rozdziale
    period: z.string().optional(),
  }),
});

const photos = defineCollection({
  loader: glob({ base: './src/content/photos', pattern: '**/*.md' }),
  schema: ({ image }) => z.object({
    title: z.string(),
    chapter: z.string(),
    order: z.number().int().nonnegative(),
    image: image(),
    alt: z.string().optional(),
    date_text: z.string().optional(),
    place: z.string().optional(),
    people: z.array(z.string()).optional(),
    author: z.string().optional(),
    source: z.string().optional(),
    rights: z.string().optional(),
  }),
});

// Osobna kolekcja opisow PDF. Bez ingerencji w kolekcje zdjec.
const publications = defineCollection({
  loader: glob({ base: './src/content/publications', pattern: '**/*.md' }),
  schema: z.object({
    title: z.string(),
    file: z.string(),
    authors: z.string().optional(),
    journal: z.string().optional(),
    year: z.union([z.string(), z.number()]).optional(),
    volume: z.string().optional(),
    issue: z.string().optional(),
    pages: z.string().optional(),
    doi: z.string().optional(),
    order: z.number().int().nonnegative().default(9999),
    note: z.string().optional(),
  }),
});

export const collections = { chapters, photos, publications };

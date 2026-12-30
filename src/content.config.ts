import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

/**
 * Blog (Opt-in). Artikel als Markdown in src/content/blog/. Mit `cover` bekommt ein
 * Artikel ein Foto, seine Karte wächst dann in ihn hinein; ohne bleibt es eine Karte
 * mit Text.
 * Zum Entfernen des Blogs: diesen Ordner, src/pages/blog/,
 * src/pages/rss.xml.ts und die Blog-Links in SiteHeader/SiteFooter löschen.
 */
const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: ({ image }) => z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    author: z.string().default('LUMEN Team'),
    cover: image().optional(),
  }),
});

/**
 * Referenzen (Opt-in), je Sprache ein Ordner, gleiche Dateinamen: src/content/cases/de/
 * und en/. Die Karten zeigt CasesPhoto.astro, die Seiten src/pages/cases/.
 */
const cases = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/cases' }),
  schema: ({ image }) => z.object({
    client: z.string(),
    title: z.string(),
    metric: z.string(),
    label: z.string(),
    description: z.string(),
    photo: image(),
    /** CSS object-position, wenn die Mitte nicht passt */
    focus: z.string().optional(),
    order: z.number(),
  }),
});

export const collections = { blog, cases };

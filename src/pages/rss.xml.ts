import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { articleHref, getArticles } from '../lib/content';
import { SECTIONS } from '../lib/sections';
import { SITE } from '../lib/site';

export async function GET(context: APIContext) {
  const articles = await getArticles();
  return rss({
    title: SITE.name,
    description: SITE.tagline,
    site: new URL(import.meta.env.BASE_URL, context.site ?? 'https://and-one.sean1027-lee.workers.dev').href,
    customData: '<language>ko</language>',
    items: articles.map((a) => ({
      title: a.data.title,
      description: a.data.dek,
      pubDate: a.data.publishedAt,
      link: articleHref(a.id),
      categories: [
        SECTIONS.find((s) => s.slug === a.data.section)?.label ?? a.data.section,
        ...a.data.tags,
      ],
    })),
  });
}

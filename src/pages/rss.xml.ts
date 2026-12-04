import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getArticles } from '../lib/content';
import { SECTIONS } from '../lib/sections';
import { SITE } from '../lib/site';

export async function GET(context: APIContext) {
  const articles = await getArticles();
  return rss({
    title: SITE.name,
    description: SITE.tagline,
    site: context.site ?? 'https://and-one.pages.dev',
    customData: '<language>ko</language>',
    items: articles.map((a) => ({
      title: a.data.title,
      description: a.data.dek,
      pubDate: a.data.publishedAt,
      link: `/articles/${a.id}/`,
      categories: [
        SECTIONS.find((s) => s.slug === a.data.section)?.label ?? a.data.section,
        ...a.data.tags,
      ],
    })),
  });
}

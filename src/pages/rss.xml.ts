import rss from '@astrojs/rss';
import type { APIContext } from 'astro';

// Phase 2에서 articles 컬렉션을 연결한다.
export function GET(context: APIContext) {
  return rss({
    title: 'and one',
    description: '뉴스는 빠르게 지나가고, and one은 남는다.',
    site: context.site ?? 'https://and-one.pages.dev',
    items: [],
    customData: '<language>ko</language>',
  });
}

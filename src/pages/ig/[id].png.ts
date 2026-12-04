/** 기사 카드 이미지 (ig) — src/lib/card.ts */
import type { APIRoute, GetStaticPaths } from 'astro';
import { getArticles, type Article } from '../../lib/content';
import { renderCard } from '../../lib/card';

export const getStaticPaths = (async () =>
  (await getArticles()).map((article) => ({
    params: { id: article.id },
    props: { article },
  }))) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
  const png = await renderCard((props as { article: Article }).article, 'ig');
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};

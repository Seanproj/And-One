/**
 * 사이트 내부 경로에 base를 붙인다.
 * Cloudflare Pages(루트 배포)에서는 base가 '/'라 그대로, GitHub Pages(/And-One/)에서는 접두어가 붙는다.
 * 내부 링크는 항상 이 함수를 거친다: href={url('/archive/')}
 */
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

export function url(path: string): string {
  if (!path.startsWith('/'))
    throw new Error(`[and one] url()에는 /로 시작하는 경로를 넘긴다: "${path}"`);
  return `${BASE}${path}`;
}

/** base를 뗀 경로 (현재 페이지 판별용) */
export function stripBase(pathname: string): string {
  return BASE && pathname.startsWith(BASE) ? pathname.slice(BASE.length) || '/' : pathname;
}

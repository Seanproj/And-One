import { url } from './url';
import { getCollection, type CollectionEntry } from 'astro:content';
import { SHOW_DRAFTS } from 'astro:env/server';

export type Article = CollectionEntry<'articles'>;
export type Product = CollectionEntry<'products'>;
export type Brand = CollectionEntry<'brands'>;
export type Model = CollectionEntry<'models'>;

/**
 * 개발 서버에서는 draft(SAMPLE 포함)도 보이고, 프로덕션 빌드에서는 숨긴다.
 * 미리보기 빌드(SHOW_DRAFTS=true)에서는 보이되 사이트 전체가 noindex가 된다.
 */
export const includeDrafts = import.meta.env.DEV || SHOW_DRAFTS;

/** 발행된 기사, 최신순. 인덱스 번호(no) 중복이면 빌드를 멈춘다. */
export async function getArticles(): Promise<Article[]> {
  const all = await getCollection('articles', (a) => includeDrafts || !a.data.draft);
  assertUniqueNumbers(all);
  await assertNoDraftProducts(all);
  return all.sort((a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime());
}

export async function getProducts(): Promise<Product[]> {
  return getCollection('products', (p) => includeDrafts || !p.data.draft);
}

export async function getBrands(): Promise<Brand[]> {
  const all = await getCollection('brands');
  return all.sort((a, b) => a.data.name.localeCompare(b.data.name, 'en'));
}

export async function getModels(): Promise<Model[]> {
  const all = await getCollection('models');
  return all.sort((a, b) => a.data.name.localeCompare(b.data.name, 'en'));
}

/** 발행 글이 draft 제품을 참조하면 제품 페이지가 없어 링크가 깨진다 → 빌드 실패 */
async function assertNoDraftProducts(articles: Article[]) {
  const drafts = new Set((await getCollection('products', (p) => p.data.draft)).map((p) => p.id));
  for (const a of articles) {
    if (a.data.draft) continue;
    const bad = a.data.products.filter((p) => drafts.has(p.id)).map((p) => p.id);
    if (bad.length) {
      throw new Error(`[and one] 발행 글 "${a.id}"이 draft 제품을 참조한다: ${bad.join(', ')}`);
    }
  }
}

function assertUniqueNumbers(articles: Article[]) {
  const seen = new Map<number, string>();
  for (const a of articles) {
    const no = a.data.no;
    if (no === undefined) continue;
    const prev = seen.get(no);
    if (prev) throw new Error(`[and one] 인덱스 번호 NO. ${no} 중복: ${prev}, ${a.id}`);
    seen.set(no, a.id);
  }
}

/** 다음 발행 글에 붙일 번호 */
export async function nextArticleNumber(): Promise<number> {
  const all = await getCollection('articles');
  return Math.max(0, ...all.map((a) => a.data.no ?? 0)) + 1;
}

/* ------------------------------------------------------------------ */
/* 출시 상태 — 저장하지 않고 빌드 날짜로 계산한다 (일일 재빌드 전제)      */
/* ------------------------------------------------------------------ */

/** inline: 출시 이벤트가 없는 상시 판매(GR) 모델 — release 블록 자체가 없을 때 */
export type ReleaseStatus = 'upcoming' | 'released' | 'tba' | 'inline';

/** 독자 기준 시간대. 날짜 비교는 서울 날짜(YYYY-MM-DD) 문자열로 한다. */
const TIME_ZONE = 'Asia/Seoul';

export function todayInSeoul(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE }).format(now);
}

/** YAML의 2027-02-01 은 UTC 자정 Date가 되므로 UTC 기준으로 날짜만 꺼낸다. */
function isoDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function releaseStatus(product: Product, now: Date = new Date()): ReleaseStatus {
  if (!product.data.release) return 'inline';
  const date = product.data.release.date;
  if (!date) return 'tba';
  return isoDay(date) > todayInSeoul(now) ? 'upcoming' : 'released';
}

/* ------------------------------------------------------------------ */
/* 링크·관계                                                           */
/* ------------------------------------------------------------------ */

/* ------------------------------------------------------------------ */
/* 토픽: SNEAKERS / STREETWEAR — 따로 입력하지 않고 기사에서 자동으로 정한다 */
/* ------------------------------------------------------------------ */

export type Topic = 'sneakers' | 'streetwear';
export const TOPICS: { slug: Topic; label: string }[] = [
  { slug: 'sneakers', label: 'Sneakers' },
  { slug: 'streetwear', label: 'Streetwear' },
];
export const topicHref = (t: Topic) => url(`/${t}/`);

/** 신발 제품이 연결됐거나 SNEAKER CULTURE 섹션이면 sneakers, 아니면 streetwear */
export async function articleTopics(articles: Article[]): Promise<Map<string, Topic>> {
  const sneakerIds = new Set(
    (await getCollection('products', (p) => p.data.category === 'sneaker')).map((p) => p.id),
  );
  return new Map(
    articles.map((a) => [
      a.id,
      a.data.section === 'sneaker-culture' || a.data.products.some((p) => sneakerIds.has(p.id))
        ? 'sneakers'
        : 'streetwear',
    ]),
  );
}

export const articleHref = (id: string) => url(`/articles/${id}/`);
export const brandHref = (id: string) => url(`/brands/${id}/`);
export const productHref = (id: string) => url(`/products/${id}/`);

/** 협업 페어 키: 브랜드 id를 정렬해 이어 붙인다 ('nike--stussy') */
export function pairKey(ids: string[]): string {
  return [...ids].sort().join('--');
}

/** 기사 → 이 제품을 다루는 기사 */
export function articlesForProduct(articles: Article[], productId: string): Article[] {
  return articles.filter((a) => a.data.products.some((p) => p.id === productId));
}

export function productBrandIds(p: Product): string[] {
  return [p.data.brand.id, ...p.data.collaborators.map((c) => c.id)];
}

export const CONFIDENCE_LABEL = {
  confirmed: 'CONFIRMED',
  expected: 'EXPECTED',
  rumored: 'RUMORED',
} as const;

export const STATUS_LABEL: Record<ReleaseStatus, string> = {
  upcoming: 'UPCOMING',
  released: 'RELEASED',
  tba: 'TBA',
  inline: 'INLINE',
};

export const modelHref = (id: string) => url(`/models/${id}/`);

export const DROP_METHOD_LABEL = {
  fcfs: '선착순',
  raffle: '추첨',
  'in-store': '매장 한정',
  'app-draw': '앱 드로우',
} as const;

export const SIZING_LABEL = {
  'true-to-size': '정사이즈',
  'half-down': '반 치수 작게',
  'half-up': '반 치수 크게',
  'full-down': '한 치수 작게',
  'full-up': '한 치수 크게',
} as const;

export const WIDTH_LABEL = {
  narrow: '발볼 좁음',
  regular: '발볼 보통',
  wide: '발볼 넓음',
} as const;

/** 한국 구매 정보: KR 발매·KRW 정가·KR 판매처. 하나도 없으면 null (= 국내 미확인) */
export function koreaInfo(product: Product) {
  const r = product.data.release;
  if (!r) return null;
  const drop = r.drops.find((d) => d.region === 'KR');
  const price = r.prices.find((x) => x.currency === 'KRW' || x.region === 'KR');
  const retailers = r.retailers.filter((x) => x.region === 'KR');
  if (!drop && !price && retailers.length === 0) return null;
  return { drop, price, retailers };
}

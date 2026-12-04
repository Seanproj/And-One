/** 사이트 섹션 정의 (docs/BRIEF.md 4장). 내비·라벨·스키마가 모두 이 목록을 쓴다. */
export const SECTIONS = [
  { no: '01', slug: 'brand-file', label: 'BRAND FILE' },
  { no: '02', slug: 'sneaker-culture', label: 'SNEAKER CULTURE' },
  { no: '03', slug: 'street-style', label: 'STREET STYLE' },
  { no: '04', slug: 'collaboration', label: 'COLLABORATION' },
  { no: '05', slug: 'product-study', label: 'PRODUCT STUDY' },
  { no: '06', slug: 'the-latest', label: 'THE LATEST' },
] as const;

export type Section = (typeof SECTIONS)[number];
export type SectionSlug = Section['slug'];

export const SECTION_SLUGS = SECTIONS.map((s) => s.slug) as [SectionSlug, ...SectionSlug[]];

export function sectionHref(slug: SectionSlug): string {
  return `/sections/${slug}`;
}

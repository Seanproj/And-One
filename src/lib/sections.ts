import { url } from './url';
/** 사이트 섹션 정의 (docs/BRIEF.md 4장). 내비·라벨·스키마가 모두 이 목록을 쓴다. */
export const SECTIONS = [
  {
    no: '01',
    slug: 'brand-file',
    label: 'BRAND FILE',
    role: '브랜드의 역사와 디자인 언어, 대표 아이템을 한 편에 정리한다.',
  },
  {
    no: '02',
    slug: 'sneaker-culture',
    label: 'SNEAKER CULTURE',
    role: '모델의 계보와 컬러웨이, 출시의 맥락을 기록한다.',
  },
  {
    no: '03',
    slug: 'street-style',
    label: 'STREET STYLE',
    role: '직접 찍은 스냅과 보유 아이템으로 스타일을 편집한다.',
  },
  {
    no: '04',
    slug: 'collaboration',
    label: 'COLLABORATION',
    role: '협업의 배경을 해설하고 브랜드 페어별로 기록한다.',
  },
  {
    no: '05',
    slug: 'product-study',
    label: 'PRODUCT STUDY',
    role: '직접 잰 실측과 소재·핏·품질을 같은 기준으로 비교한다.',
  },
  {
    no: '06',
    slug: 'the-latest',
    label: 'THE LATEST',
    role: '한 주의 흐름을 5–10개 소식과 한 줄 코멘트로 정리한다.',
  },
] as const;

export type Section = (typeof SECTIONS)[number];
export type SectionSlug = Section['slug'];

export const SECTION_SLUGS = SECTIONS.map((s) => s.slug) as [SectionSlug, ...SectionSlug[]];

export function sectionHref(slug: SectionSlug): string {
  return url(`/sections/${slug}/`);
}

export function getSection(slug: SectionSlug): Section {
  const section = SECTIONS.find((s) => s.slug === slug);
  if (!section) throw new Error(`Unknown section: ${slug}`);
  return section;
}

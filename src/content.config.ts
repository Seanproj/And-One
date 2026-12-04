/**
 * and one 콘텐츠 모델 — docs/CONTENT_MODEL.md 가 설명서다. 구조를 바꾸면 그 문서도 함께 고친다.
 *
 * brands ──< products >── articles
 */
import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { SECTION_SLUGS } from './lib/sections';

/* ------------------------------------------------------------------ */
/* 공통                                                                */
/* ------------------------------------------------------------------ */

/** 슬러그 규칙: 소문자·숫자·하이픈 ASCII (CLAUDE.md) */
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function assertSlug(id: string, file: string): string {
  if (!SLUG.test(id)) {
    throw new Error(
      `[and one] 잘못된 파일명 "${file}" → id "${id}". 소문자·숫자·하이픈 ASCII만 쓴다 (예: stussy).`,
    );
  }
  return id;
}

/** brands/stussy.yaml → "stussy" */
const dataId = ({ entry }: { entry: string }) => assertSlug(entry.replace(/\.ya?ml$/, ''), entry);

/** articles/2026-12-04-stussy-brand-file.mdx → "stussy-brand-file" (URL: /articles/stussy-brand-file) */
const articleId = ({ entry }: { entry: string }) => {
  const match = /^(\d{4}-\d{2}-\d{2})-(.+)\.mdx?$/.exec(entry);
  if (!match?.[2]) {
    throw new Error(`[and one] 기사 파일명은 YYYY-MM-DD-slug.mdx 형식이어야 한다: "${entry}"`);
  }
  return assertSlug(match[2], entry);
};

const source = z.object({
  name: z.string().min(1),
  url: z.url(),
});

export const CURRENCIES = ['KRW', 'USD', 'EUR', 'JPY', 'GBP'] as const;
export const REGIONS = ['KR', 'EU', 'US', 'JP', 'UK', 'GLOBAL'] as const;

/** 사이트 전체 공통 측정 부위 (docs/MEASURE_GUIDE.md). 단위 cm. */
export const MEASURE_KEYS = [
  // 상의
  'length',
  'chest',
  'shoulder',
  'sleeve',
  'hem',
  // 하의
  'waist',
  'rise',
  'thigh',
  'inseam',
  'legOpening',
] as const;
export type MeasureKey = (typeof MEASURE_KEYS)[number];

const measureValues = z
  .object(
    Object.fromEntries(MEASURE_KEYS.map((k) => [k, z.number().positive().optional()])) as Record<
      MeasureKey,
      z.ZodOptional<z.ZodNumber>
    >,
  )
  .strict();

/* ------------------------------------------------------------------ */
/* brands — src/content/brands/*.yaml                                  */
/* ------------------------------------------------------------------ */

const brands = defineCollection({
  loader: glob({ base: './src/content/brands', pattern: '*.{yaml,yml}', generateId: dataId }),
  schema: z.object({
    name: z.string().min(1), // 'Stüssy'
    nameKo: z.string().min(1), // '스투시' — 필터·검색용
    aliases: z.array(z.string()).default([]), // 'Stussy', 'STÜSSY' 등 다른 표기
    founded: z.number().int().min(1800).max(2100).optional(),
    founder: z.string().optional(),
    origin: z.string().optional(), // 'Laguna Beach, CA'
    summary: z.string().min(1), // 2–3문장, 직접 쓴 문장
    website: z.url().optional(),
    instagram: z
      .string()
      .regex(/^[A-Za-z0-9._]+$/, '@ 없이 핸들만')
      .optional(),
    /** 브랜드 페이지 연도별 타임라인의 수동 항목 (제품·기사는 자동으로 합쳐진다) */
    timeline: z.array(z.object({ year: z.number().int(), event: z.string().min(1) })).default([]),
    sources: z.array(source).default([]),
  }),
});

/* ------------------------------------------------------------------ */
/* products — src/content/products/*.yaml                              */
/* ------------------------------------------------------------------ */

const products = defineCollection({
  loader: glob({ base: './src/content/products', pattern: '*.{yaml,yml}', generateId: dataId }),
  schema: ({ image }) =>
    z
      .object({
        brand: reference('brands'),
        collaborators: z.array(reference('brands')).default([]),
        model: z.string().min(1), // 'Samba OG'
        name: z.string().min(1), // 표시명 'adidas Samba OG "Cloud White"'
        category: z.enum(['sneaker', 'apparel', 'accessory']),
        colorway: z.string().optional(),
        styleCode: z.string().optional(),
        season: z
          .string()
          .regex(/^(SS|FW|HO|SP|SU|FA)\d{2}$/, '예: FW26, SS27')
          .optional(),
        release: z
          .object({
            date: z.coerce.date().optional(),
            /** 날짜가 정확하지 않을 때 표시용 ('2027 Spring', '2027.02 중') */
            window: z.string().optional(),
            dateConfidence: z.enum(['confirmed', 'expected', 'rumored']),
            /** 지역별 정가. 한국 정가가 따로 있으면 KRW로 함께 적는다 */
            prices: z
              .array(
                z.object({
                  amount: z.number().positive(),
                  currency: z.enum(CURRENCIES),
                  region: z.enum(REGIONS).optional(),
                }),
              )
              .default([]),
            retailers: z
              .array(
                z.object({
                  name: z.string().min(1),
                  url: z.url().optional(),
                  region: z.enum(REGIONS).optional(),
                }),
              )
              .default([]),
          })
          .optional(),
        image: z
          .object({ src: image(), alt: z.string().min(1), credit: z.string().min(1) })
          .optional(),
        measurements: z
          .object({
            sizeSystem: z.enum(['alpha', 'US', 'EU', 'JP', 'KR', 'numeric']),
            measuredBy: z.enum(['and-one', 'brand']),
            measuredAt: z.coerce.date().optional(),
            rows: z.array(z.object({ size: z.string().min(1), values: measureValues })).min(1),
          })
          .optional(),
        materials: z.array(z.string()).default([]),
        draft: z.boolean().default(false),
        sources: z.array(source).default([]),
      })
      .superRefine((p, ctx) => {
        if (p.category === 'sneaker' && p.measurements) {
          ctx.addIssue({
            code: 'custom',
            path: ['measurements'],
            message: '신발은 실측표 대신 기사의 study.fitNotes 로 핏을 기록한다.',
          });
        }
        if (
          p.release &&
          !p.release.date &&
          !p.release.window &&
          p.release.dateConfidence !== 'rumored'
        ) {
          ctx.addIssue({
            code: 'custom',
            path: ['release'],
            message: '날짜도 window도 없으면 dateConfidence는 rumored여야 한다.',
          });
        }
        if (p.collaborators.some((c) => c.id === p.brand.id)) {
          ctx.addIssue({
            code: 'custom',
            path: ['collaborators'],
            message: 'collaborators에 메인 브랜드를 다시 넣지 않는다.',
          });
        }
      }),
});

/* ------------------------------------------------------------------ */
/* articles — src/content/articles/YYYY-MM-DD-slug.mdx                 */
/* ------------------------------------------------------------------ */

const articles = defineCollection({
  loader: glob({ base: './src/content/articles', pattern: '*.{md,mdx}', generateId: articleId }),
  schema: ({ image }) =>
    z
      .object({
        title: z.string().min(1),
        titleEn: z.string().optional(),
        dek: z.string().min(1),
        section: z.enum(SECTION_SLUGS),
        /** 인덱스 번호 (NO. 0042). 발행 시 부여하고 바꾸지 않는다. draft는 비워도 된다 */
        no: z.number().int().positive().optional(),
        brands: z.array(reference('brands')).default([]),
        products: z.array(reference('products')).default([]),
        tags: z.array(z.string()).default([]),
        publishedAt: z.coerce.date(),
        updatedAt: z.coerce.date().optional(),
        cover: z.object({
          src: image(),
          alt: z.string().min(1),
          credit: z.string().min(1), // 'Photo: and one' / 'Image: adidas'
        }),
        featured: z.boolean().default(false),
        draft: z.boolean().default(false),
        sources: z.array(source).min(1, '모든 글에 출처 최소 1개'),
        study: z
          .object({
            sizeWorn: z.string().optional(),
            wearerHeightCm: z.number().int().min(100).max(230).optional(),
            fitNotes: z.string().min(1),
            verdict: z.string().min(1),
          })
          .optional(),
      })
      .superRefine((a, ctx) => {
        const issue = (path: string, message: string) =>
          ctx.addIssue({ code: 'custom', path: [path], message });

        if (!a.draft && a.no === undefined) {
          issue('no', '발행(draft: false)하는 글에는 인덱스 번호 no가 필요하다.');
        }
        if (a.updatedAt && a.updatedAt < a.publishedAt) {
          issue('updatedAt', 'updatedAt은 publishedAt보다 이전일 수 없다.');
        }
        if (a.section !== 'the-latest' && a.brands.length === 0) {
          issue('brands', 'THE LATEST 외 섹션은 brands가 1개 이상 필요하다.');
        }
        if (a.section === 'product-study') {
          if (a.products.length === 0) issue('products', 'PRODUCT STUDY는 products 1개 이상 필요.');
          if (!a.study) issue('study', 'PRODUCT STUDY는 study 블록이 필요.');
        } else if (a.study) {
          issue('study', 'study 블록은 product-study 섹션에서만 쓴다.');
        }
        if (a.section === 'collaboration' && a.brands.length < 2) {
          issue('brands', 'COLLABORATION은 협업한 브랜드를 2개 이상 넣는다.');
        }
      }),
});

export const collections = { brands, products, articles };

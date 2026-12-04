/**
 * and one 콘텐츠 모델 — docs/CONTENT_MODEL.md 가 설명서다. 구조를 바꾸면 그 문서도 함께 고친다.
 *
 * brands ──< models ──< products >── articles
 *        └──────< products
 */
import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { SECTION_SLUGS } from './lib/sections';
import { MEASURE_KEYS, type MeasureKey } from './lib/measure';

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
/** 발매 방식: 선착순 · 추첨 · 매장 한정 · 앱 드로우 */
export const DROP_METHODS = ['fcfs', 'raffle', 'in-store', 'app-draw'] as const;
/** 신발 사이즈감 (평소 신는 사이즈 기준) */
export const SIZINGS = ['true-to-size', 'half-down', 'half-up', 'full-down', 'full-up'] as const;
export const WIDTHS = ['narrow', 'regular', 'wide'] as const;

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
/* models — src/content/models/*.yaml  (모델 계보: Samba, Air Jordan 11) */
/* ------------------------------------------------------------------ */

const models = defineCollection({
  loader: glob({ base: './src/content/models', pattern: '*.{yaml,yml}', generateId: dataId }),
  schema: z.object({
    name: z.string().min(1), // 'Samba'
    nameKo: z.string().optional(), // '삼바' — 검색용
    brand: reference('brands'),
    category: z.enum(['sneaker', 'apparel', 'accessory']),
    aliases: z.array(z.string()).default([]),
    /** 첫 출시 연도 — 확인된 경우만 */
    introduced: z.number().int().min(1900).max(2100).optional(),
    designer: z.string().optional(),
    summary: z.string().min(1), // 2–3문장, 직접 쓴 문장
    /** 세대·버전 연표. 같은 이름의 다른 모델(OG·Classic·ADV)을 구분하는 곳 */
    lineage: z
      .array(
        z.object({
          year: z.number().int().optional(),
          name: z.string().min(1), // 'Samba OG'
          note: z.string().min(1),
        }),
      )
      .default([]),
    sources: z.array(source).min(1, '모델 페이지도 출처 최소 1개'),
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
        /** 공식 컬러명 (브랜드 표기 그대로) */
        colorway: z.string().optional(),
        /** 통칭·별명 ('Space Jam', 'Bred'). 공식 컬러명과 따로 적고 검색에 쓴다 */
        nickname: z.string().optional(),
        /** 생산국 — 'Germany', 'United Kingdom'. 확인된 경우만 */
        madeIn: z.string().optional(),
        /** 모델 계보 (models 컬렉션) */
        modelLine: reference('models').optional(),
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
            /**
             * 지역·판매처별 발매. 대표 날짜는 위의 date, 지역마다 다를 때 여기에 적는다.
             * (예: 한국은 하루 늦게, Stüssy 매장 선발매 → SNKRS 일반 발매)
             */
            drops: z
              .array(
                z.object({
                  region: z.enum(REGIONS),
                  date: z.coerce.date().optional(),
                  /** 현지 시각 'HH:MM' */
                  time: z
                    .string()
                    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "예: '10:00'")
                    .optional(),
                  method: z.enum(DROP_METHODS).optional(),
                  retailer: z.string().optional(),
                  url: z.url().optional(),
                  note: z.string().optional(),
                }),
              )
              .default([]),
          })
          .optional(),
        /** 신발 사이즈감 — 직접 신어 본 경우만. 의류는 measurements를 쓴다 */
        fit: z
          .object({
            sizing: z.enum(SIZINGS),
            width: z.enum(WIDTHS).optional(),
            /** 직접 잰 깔창 길이(mm) — testedSize 기준 */
            insoleMm: z.number().int().min(150).max(350).optional(),
            /** 잰 사이즈 'US 9 / 270' */
            testedSize: z.string().optional(),
            note: z.string().optional(),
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
            message: '신발은 실측표 대신 fit(사이즈감·깔창 길이)을 쓴다.',
          });
        }
        if (p.category !== 'sneaker' && p.fit) {
          ctx.addIssue({
            code: 'custom',
            path: ['fit'],
            message: 'fit은 신발 전용이다. 의류는 measurements를 쓴다.',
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

export const collections = { brands, models, products, articles };

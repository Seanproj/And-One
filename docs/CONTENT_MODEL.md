# Content Model

아카이브의 가치는 **데이터 연결**에서 나온다. 기사(articles)만 쌓으면 블로그가 되고, 브랜드·제품이 연결되면 아카이브가 된다.
나중에 구조를 바꾸면 모든 파일을 고쳐야 하므로 이 모델은 Phase 2에서 확정한다.

```
brands ──< products >── articles
  │          │  └ collaborators: brands[]
  │          └ release (date, price, retailers)
  └──────────────< articles.brands
```

> **확정 (Phase 2, 2026.12.04)** — 실제 스키마는 `src/content.config.ts`. 이 문서와 다르면 코드가 기준이고, 바꿀 때 둘 다 고친다.

## 0. Phase 2 검토 — 기사 3개를 가정해 본 결과

| 가정한 기사 | 발견 | 조치 |
|---|---|---|
| BRAND FILE: Stüssy | 브랜드 페이지 "연도별 타임라인"의 원천이 없음 | `brands.timeline[]` 추가 (제품·기사 날짜와 자동 병합) |
| 〃 | 한글 브랜드명 필드가 없어 필터·검색에서 "스투시"로 못 찾음 (5장 메모와 충돌) | `nameKo`, `aliases[]` 추가 |
| 〃 | 브랜드 기본 정보에도 출처가 필요 (Archive 원칙) | `brands.sources[]` 추가 |
| PRODUCT STUDY: 후디 실측 | 한국 정가가 USD 환산과 다른 경우가 많은데 가격이 1개뿐 | `retailPrice` → `release.prices[]` (통화·지역별) |
| 〃 | 직접 잰 날짜가 없어 시즌 간 비교 시 신뢰도 판단 불가 | `measurements.measuredAt` 추가 |
| 〃 | KAPITAL 1·2·3 같은 브랜드 고유 사이즈를 표현 못 함 | `sizeSystem`에 `numeric` 추가 |
| THE LATEST 주간 다이제스트 | "2027 봄 예정"처럼 날짜 없는 루머를 표시할 곳이 없음 | `release.window` 추가. 날짜·window 모두 없으면 `rumored`만 허용 |
| 〃 | SAMPLE 제품이 출시 캘린더에 섞일 위험 | `products.draft` 추가 (프로덕션 빌드에서 제외) |
| 공통 | `NO. 0042` 인덱스 번호를 날짜순으로 계산하면, 과거 날짜 글을 추가할 때 번호가 밀려 영구성이 깨짐 | `articles.no` 명시 필드. 발행(`draft: false`) 시 필수, 중복 시 빌드 실패 |
| 공통 (과한 필드) | 다이제스트는 브랜드가 많거나 없을 수 있음 | `brands`는 THE LATEST만 0개 허용 |

## 1. brands — `src/content/brands/*.yaml`
```ts
{
  name: string,              // 'Stüssy'
  nameKo: string,            // '스투시'
  aliases: string[],         // ['Stussy', 'STÜSSY']
  founded?: number,
  founder?: string,
  origin?: string,           // 'Laguna Beach, CA'
  summary: string,           // 2–3문장, 직접 쓴 문장
  website?: url,
  instagram?: string,        // '@' 없이 핸들
  timeline: { year: number, event: string }[],
  sources: { name, url }[],
}
// id = 파일명 = slug ('stussy'). 규칙에 안 맞는 파일명은 빌드 실패.
```

## 2. products — `src/content/products/*.yaml`
출시 캘린더, 협업 타임라인, 실측 비교의 원천 데이터. id = 파일명 (`brand-model-colorway`).
```ts
{
  brand: reference('brands'),
  collaborators: reference('brands')[],    // 협업이면 채운다 → 협업 타임라인 자동 생성
  model: string,                           // 'Samba OG'
  name: string,                            // 표시명 'adidas Samba OG "Cloud White"'
  category: 'sneaker' | 'apparel' | 'accessory',
  colorway?: string,                       // 공식 컬러명 (브랜드 표기 그대로)
  nickname?: string,                       // 통칭 'Space Jam' — 공식 컬러명과 분리, 검색·부제에 쓴다
  madeIn?: string,                         // 'Germany', 'United Kingdom' — 확인된 경우만
  modelLine?: reference('models'),         // 모델 계보 페이지에 자동 연결
  styleCode?: string,
  season?: string,                         // 'FW26' 형식 검증 (SS|FW|HO|SP|SU|FA + 2자리)
  release?: {
    date?: date,
    window?: string,                       // 날짜가 불확실할 때 '2027 Spring'
    dateConfidence: 'confirmed' | 'expected' | 'rumored',
    prices: { amount, currency: 'KRW'|'USD'|'EUR'|'JPY'|'GBP', region?: 'KR'|'EU'|'US'|'JP'|'UK'|'GLOBAL' }[],
    retailers: { name, url?, region? }[],
    drops: {                               // 지역·판매처별 발매 (대표 날짜와 다를 때)
      region, date?, time?: 'HH:MM',
      method?: 'fcfs' | 'raffle' | 'in-store' | 'app-draw',   // 선착순·추첨·매장 한정·앱 드로우
      retailer?, url?, note?,
    }[],
  },
  fit?: {                                  // 신발 전용, 직접 신어 본 경우만
    sizing: 'true-to-size' | 'half-down' | 'half-up' | 'full-down' | 'full-up',
    width?: 'narrow' | 'regular' | 'wide', // 발볼
    insoleMm?: number,                     // 직접 잰 깔창 길이 (testedSize 기준)
    testedSize?: string,                   // 'US 9 / 270'
    note?: string,
  },
  image?: { src: image(), alt, credit },
  measurements?: {                          // PRODUCT STUDY용. 단위 cm. 신발은 금지
    sizeSystem: 'alpha' | 'numeric' | 'US' | 'EU' | 'JP' | 'KR',
    measuredBy: 'and-one' | 'brand',
    measuredAt?: date,
    rows: { size: string, values: { [MeasureKey]?: number } }[],   // 정의되지 않은 key는 빌드 실패
  },
  materials: string[],
  draft: boolean,                           // SAMPLE·미확정 엔트리
  sources: { name, url }[],
}
```

**한국 구매 정보 우선.** 제품 스펙 표 맨 위 `Korea` 행에 KR 발매(`drops`의 KR) · KRW 정가 · KR 판매처를 모아 보여 준다. 하나도 없으면 "국내 발매·정가 미확인"을 적는다(빈칸보다 낫다).
**신발 사이즈.** 신발은 실측표 대신 `fit`(사이즈감·발볼·깔창 길이)을 쓴다. 의류는 `measurements`. 서로 바꿔 쓰면 빌드가 멈춘다.

**출시 상태는 저장하지 않고 계산한다.** `releaseStatus()` (`src/lib/content.ts`)가 `release.date`와 빌드 날짜(서울 기준)를 비교해 `upcoming` / `released` / `tba`를 정한다. `release` 블록이 아예 없는 상시 판매(GR) 모델은 `inline`(표시: INLINE)이며 출시 캘린더에 나오지 않는다. 이를 위해 하루 1회 자동 재빌드(Cloudflare Pages deploy hook + GitHub Actions cron)를 둔다 (Phase 4).

### MeasureKey (사이트 전체 공통 측정 기준)
측정 방법은 `docs/MEASURE_GUIDE.md`.
- 상의: `length`(총장), `chest`(가슴단면), `shoulder`(어깨), `sleeve`(소매), `hem`(밑단단면)
- 하의: `waist`(허리단면), `rise`(밑위), `thigh`(허벅지단면), `inseam`(인심), `legOpening`(밑단단면), `length`(총장)
- 신발: 실측 대신 기사 `study.fitNotes`(정사이즈/반업/반다운, 발볼)

## 2-1. models — `src/content/models/*.yaml` (모델 계보)
이름이 비슷한 모델(Samba OG / Samba ADV, 991 / 991v2)을 구분하는 페이지. id = `brand-model` (`adidas-samba`).
```ts
{
  name: string,                 // 'Samba'
  nameKo?: string,              // '삼바' — 검색용
  brand: reference('brands'),
  category: 'sneaker' | 'apparel' | 'accessory',
  aliases: string[],
  introduced?: number,          // 첫 출시 연도 — 확인된 경우만
  designer?: string,
  summary: string,              // 직접 쓴 2–3문장
  lineage: { year?, name, note }[],   // 세대·버전
  sources: { name, url }[],     // 최소 1개
}
```
제품은 `modelLine: adidas-samba`로 연결하면 모델 페이지 Products 목록에 자동으로 들어간다.

## 3. articles — `src/content/articles/*.mdx`
```ts
{
  title: string,
  titleEn?: string,
  dek: string,
  section: 'brand-file'|'sneaker-culture'|'street-style'|'collaboration'|'product-study'|'the-latest',
  no?: number,                               // NO. 0042. 발행 시 필수, 한 번 정하면 바꾸지 않음
  brands: reference('brands')[],
  products: reference('products')[],
  tags: string[],
  publishedAt: date,
  updatedAt?: date,
  cover: { src: image(), alt: string, credit: string },
  featured: boolean,
  draft: boolean,
  sources: { name: string, url: string }[],  // min(1)
  study?: {                                   // product-study 전용
    sizeWorn?: string,
    wearerHeightCm?: number,                  // 선택. 운영자가 원할 때만
    fitNotes: string,
    verdict: string,
  },
}
```
`superRefine` 검증 규칙:
- 발행 글(`draft: false`)은 `no` 필수. `no` 중복은 `getArticles()`에서 빌드 실패
- `updatedAt` ≥ `publishedAt`
- THE LATEST 외 섹션은 `brands` 1개 이상, COLLABORATION은 2개 이상
- PRODUCT STUDY는 `products` 1개 이상 + `study` 필수. 다른 섹션에서 `study` 금지

파일명: `YYYY-MM-DD-slug.mdx` → id/URL은 날짜를 뗀 `slug` (`/articles/slug`). 형식이 틀리면 빌드 실패.
draft는 `pnpm dev`에서만 보이고 프로덕션 빌드(RSS 포함)에서는 빠진다.

## 4. 파생 페이지 (데이터에서 자동 생성)
| 페이지 | 원천 |
|---|---|
| `/brands/[brand]` | 해당 브랜드의 articles + products + 협업 |
| `/releases` | products.release.date 기준 다가오는 / 지난 출시 |
| `/collabs` | collaborators가 있는 products를 브랜드 페어별 타임라인으로 |
| `/products/[id]` | 제품 정보(Korea 행 우선) + 사이즈감/실측표 + 관련 기사 |
| `/models`, `/models/[id]` | models + modelLine으로 연결된 products + 그 제품을 다룬 기사 |
| `/releases.ics` | 날짜가 있는 출시를 종일 일정으로 (캘린더 구독) |
| `/archive` | articles를 연도·섹션·브랜드·태그로 필터 |

## 5. 검색 관련 메모
Pagefind는 한국어 UI는 지원하지만 한국어 어간 분석(stemming)은 지원하지 않는다. 그래서 "슈프림의" 같은 조사 붙은 형태는 매칭이 약할 수 있다.
→ 아카이브의 1차 탐색은 **브랜드·섹션·태그 필터**로 하고, 검색은 보조 수단으로 둔다. 브랜드명은 영문·한글을 둘 다 메타데이터에 넣는다.

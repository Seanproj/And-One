# Content Model

아카이브의 가치는 **데이터 연결**에서 나온다. 기사(articles)만 쌓으면 블로그가 되고, 브랜드·제품이 연결되면 아카이브가 된다.
나중에 구조를 바꾸면 모든 파일을 고쳐야 하므로 이 모델은 Phase 2에서 확정한다.

```
brands ──< products >── articles
  │          │  └ collaborators: brands[]
  │          └ release (date, price, retailers)
  └──────────────< articles.brands
```

## 1. brands — `src/content/brands/*.yaml`
```ts
{
  name: string,              // 'Stüssy'
  founded?: number,
  founder?: string,
  origin?: string,           // 'Laguna Beach, CA'
  summary: string,           // 2–3문장
  website?: string,
  instagram?: string,
}
// id = 파일명 = slug ('stussy')
```

## 2. products — `src/content/products/*.yaml`
출시 캘린더, 협업 타임라인, 실측 비교의 원천 데이터.
```ts
{
  brand: reference('brands'),
  collaborators?: reference('brands')[],   // 협업이면 채운다 → 협업 타임라인 자동 생성
  model: string,                           // 'Samba OG'
  name: string,                            // 표시명 'adidas Samba OG "Cloud White"'
  category: 'sneaker' | 'apparel' | 'accessory',
  colorway?: string,
  styleCode?: string,
  season?: string,                         // 'FW26'
  release?: {
    date?: date,
    dateConfidence: 'confirmed' | 'expected' | 'rumored',
    retailPrice?: { amount: number, currency: 'KRW'|'USD'|'EUR'|'JPY'|'GBP' },
    retailers?: { name: string, url?: string, region?: 'KR'|'EU'|'US'|'JP'|'GLOBAL' }[],
  },
  image?: { src: image(), alt: string, credit: string },
  measurements?: {                          // PRODUCT STUDY용. 단위 cm
    sizeSystem: 'alpha' | 'US' | 'EU' | 'JP' | 'KR',
    rows: { size: string, values: Partial<Record<MeasureKey, number>> }[],
    measuredBy: 'and-one' | 'brand',        // 직접 측정 여부 표시
  },
  materials?: string[],
}
```

**출시 상태는 저장하지 않고 계산한다.** `release.date` 와 빌드 날짜를 비교해 upcoming / released 를 정한다. 이를 위해 하루 1회 자동 재빌드(Cloudflare Pages deploy hook + GitHub Actions cron)를 둔다.

### MeasureKey (사이트 전체 공통 측정 기준)
`docs/MEASURE_GUIDE.md`에 부위별 측정 방법을 사진과 함께 정의한다.
- 상의: `length`(총장), `chest`(가슴단면), `shoulder`(어깨), `sleeve`(소매), `hem`(밑단단면)
- 하의: `waist`(허리단면), `rise`(밑위), `thigh`(허벅지단면), `inseam`(인심), `legOpening`(밑단단면), `length`(총장)
- 신발: 실측 대신 `fitNotes`(정사이즈/반업/반다운, 발볼)

## 3. articles — `src/content/articles/*.mdx`
```ts
{
  title: string,
  titleEn?: string,
  dek: string,
  section: 'brand-file'|'sneaker-culture'|'street-style'|'collaboration'|'product-study'|'the-latest',
  brands: reference('brands')[],
  products?: reference('products')[],      // 본문에서 다루는 제품
  tags: string[],
  publishedAt: date,
  updatedAt?: date,
  cover: { src: image(), alt: string, credit: string },
  featured?: boolean,
  draft?: boolean,
  sources: { name: string, url: string }[],   // min(1)
  study?: {                                    // section === 'product-study' 일 때
    sizeWorn?: string,
    wearerHeightCm?: number,                   // 선택. 운영자가 원할 때만
    fitNotes: string,
    verdict: string,
  },
}
```
- `section`별 필수 필드는 zod `superRefine`으로 검증한다 (예: product-study는 `products` 1개 이상 + `study` 필수).
- 파일명: `YYYY-MM-DD-slug.mdx`, URL: `/articles/slug`

## 4. 파생 페이지 (데이터에서 자동 생성)
| 페이지 | 원천 |
|---|---|
| `/brands/[brand]` | 해당 브랜드의 articles + products + 협업 |
| `/releases` | products.release.date 기준 다가오는 / 지난 출시 |
| `/collabs` | collaborators가 있는 products를 브랜드 페어별 타임라인으로 |
| `/products/[id]` | 제품 정보 + 실측표 + 관련 기사 |
| `/archive` | articles를 연도·섹션·브랜드·태그로 필터 |

## 5. 검색 관련 메모
Pagefind는 한국어 UI는 지원하지만 한국어 어간 분석(stemming)은 지원하지 않는다. 그래서 "슈프림의" 같은 조사 붙은 형태는 매칭이 약할 수 있다.
→ 아카이브의 1차 탐색은 **브랜드·섹션·태그 필터**로 하고, 검색은 보조 수단으로 둔다. 브랜드명은 영문·한글을 둘 다 메타데이터에 넣는다.

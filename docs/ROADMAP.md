# Roadmap

원칙: **빨리 공개하고, 실제 글을 쓰면서 기능을 늘린다.** 배포는 마지막 단계가 아니라 MVP 단계에 한다.

## Phase 0 — 세팅
- [x] Astro 프로젝트 생성 (비어 있지 않은 폴더이므로 임시 폴더에서 만든 뒤 옮기거나 CLI 옵션 사용)
  - Astro 7.4 · 템플릿 다운로드가 막혀 기존 파일을 건드리지 않고 수동 구성
- [x] Tailwind, MDX, sitemap, RSS 연결 · `pnpm check` 스크립트 · Prettier
  - Tailwind v4(`@tailwindcss/vite`), build = `astro build && pagefind --site dist`
- [x] git init, GitHub 비공개 저장소 (2026.12.04 비공개 전환 확인)

## Phase 1 — 디자인 시스템
- [x] 디자인 2–3안 제안 → 선택
  - **A+B 결합안 "TABLOID × CATALOG"** 채택 (2026.12.04). 시안 확인: `/styleguide` (noindex)
- [x] 폰트·컬러 토큰, BaseLayout, Header(01–06 내비), Footer(Impressum·Datenschutz 링크)
  - Footer의 About·Impressum·Datenschutz, 섹션 링크(`/sections/[slug]`)는 Phase 3에서 페이지 생성 전까지 404

## Phase 2 — 콘텐츠 모델 확정
- [x] `content.config.ts`: brands, products, articles (+ superRefine 검증)
  - 검토 결과·변경 필드: `docs/CONTENT_MODEL.md` 0장
- [x] 브랜드 6개 (Supreme, Palace, Stüssy, Nike, Adidas, Kapital)
  - 운영자 확인 필요: 창립 정보 1차 출처 확인 후 `sources` 채우기, KAPITAL website·instagram TODO
- [x] 섹션별 SAMPLE 기사 1개, SAMPLE 제품 5개 (모두 `draft: true`)
- [x] `docs/MEASURE_GUIDE.md` 측정 기준 작성 (부위별 사진은 운영자 TODO)

## Phase 3 — MVP 공개 ★
- [x] 홈, 섹션 목록, 기사 상세, 브랜드 페이지, About, Impressum, Datenschutz
  - + `/brands` 목록, 404. Impressum 운영자 정보는 비워 둠(화면에 "작성 중" 표시), Datenschutz는 초안
- [x] 기사 컴포넌트: Credit, SourceList, ProductSpec, MeasurementTable (+ Figure). MDX에서 import 없이 사용
- [ ] Cloudflare Pages 배포, Cloudflare Web Analytics
  - 코드 준비 완료(`_headers`, 환경 변수, 비콘). 대시보드 연결은 운영자 작업 → `docs/DEPLOY.md`
- [ ] Google Search Console, Naver Search Advisor 등록
  - 인증 메타 태그는 환경 변수로 준비 완료. 등록은 배포 후 운영자 작업
- [ ] **실제 글 5편 발행 후 공개**

## Phase 4 — 아카이브
- [x] `/products/[id]`, `/releases` (날짜 기반 자동 상태 + 일일 재빌드 cron)
  - cron 워크플로 준비 완료. 동작하려면 Cloudflare 배포 훅을 GitHub secret `CF_PAGES_DEPLOY_HOOK`에 등록 (`docs/DEPLOY.md` 5장)
- [x] `/collabs` 브랜드 페어 타임라인
- [x] `/archive` 필터 (연도·섹션·브랜드·태그) — URL로 공유 가능, JS 없으면 전체 목록
- [x] Pagefind 검색 (`/search`) — 기사·제품·브랜드, 한글 브랜드명으로도 검색

## Phase 5 — 유통 자동화
- [x] 기사별 OG 이미지 자동 생성 → `/og/<id>.png` (1200×630, 빌드 시 satori + resvg, 디자인 2안 CATALOG)
- [x] 인스타그램 4:5 카드 이미지 자동 생성 → `/ig/<id>.png` (1080×1350, 캡처 스크립트 대신 OG와 같은 빌드 생성)
- [x] 실측 비교 페이지 (같은 카테고리 제품끼리) → `/measurements/` (상의·하의별, cm 눈금자 + 표)

## Phase 6 — 전문가 검토 반영 (`docs/REVIEW_EXPERT_2026-12.md`)
- [x] 1–4 모바일 헤더 압축, 한국어 제목 우선, 빨강 역할 정리, 검색 색인·draft 표시·INLINE
- [x] 5 콘텐츠 모델: `fit`·`nickname`·`madeIn`·`release.drops[]`
- [x] 6 제품 페이지 헤더(Anton 모델명 + 부제), 이미지 없을 때 스타일 코드 플레이스홀더, Korea 행 우선
- [x] 7 검색 UI 스킨, 터치 영역 44px, 링크 복사/공유, 출시 캘린더 구독 `/releases.ics`
- [x] 8 워드마크 SVG(A안) + 파비콘, 사진 가이드 `docs/PHOTO_GUIDE.md`
- [x] 9 모델 계보 `models` 컬렉션, `/models`, `/models/[id]` (Samba, Air Jordan 11, Air Huarache, 991)
  - 운영자 확인 필요: 각 모델 YAML의 TODO (Samba 첫 출시 연도, 991 첫 출시 연도, 2000년 Huarache LE)
- [ ] 신발 `fit` 데이터 — 직접 신어 본 제품부터 채우기 (운영자)

## Phase 7 — 편집 admin (Sveltia CMS, `docs/ADMIN_GUIDE.md`)
- [x] `/admin` Sveltia CMS 5.4.0 · 기사만 편집 · 삭제 대신 숨기기 · 저장=PR(editorial workflow)
- [x] 본문 블록: 이미지·구분선·제품 스펙 카드·실측표·편집 메모
- [ ] admin 2명 초대(Write) + main ruleset(Code Owners 승인 필수) (운영자)
- [ ] (선택) GitHub 버튼 로그인용 OAuth Worker (운영자)

## Phase 8 — 리디자인 (2026.12.06, 신발 우선 B안)
- [x] 메뉴 SNEAKERS · STREETWEAR · RELEASES · COLLABS · BRANDS + 검색 아이콘
- [x] 메인: 대표 글 → UPCOMING DROPS 가로 줄 → ALL/SNEAKERS/STREETWEAR 피드
- [x] 토픽 자동 분류(신발 제품 연결 또는 SNEAKER CULTURE → SNEAKERS)
- [x] BRANDS: 검색, FEATURED 글자 타일, A–Z
- [x] 흰 바탕 + 가는 선
- [ ] 제품 사진(`products.image`) 채우기 — DROPS 카드가 사진으로 바뀐다 (운영자)

## 이후 검토
- 뉴스레터, 영문판, 다크 모드
- 긴 글의 소제목 목차 (리뷰 P3), 관리·인증 가이드 시리즈 (리뷰 P3)

# and one — Claude Code 프로젝트 지침

한 사람이 운영하는 독립 스트릿 패션 매거진 웹사이트. 의류·스니커즈 중심으로 브랜드, 컬렉션, 신제품, 스타일, 협업을 **편집해서** 보여주고, 시간이 지나도 다시 찾는 **아카이브**로 쌓는다. 판매·수익화가 목적이 아니다.

작업 전 필요한 문서를 읽는다:
- 방향·섹션 정의 → `docs/BRIEF.md`
- 데이터 구조 → `docs/CONTENT_MODEL.md`
- 디자인 → `docs/DESIGN.md`
- 현재 단계 → `docs/ROADMAP.md` (진행 시 체크박스 갱신)

## 포지셔닝 한 줄
**"뉴스는 빠르게 지나가고, and one은 남는다."**
속보 경쟁(Hypebeast 등)을 하지 않는다. 한국어 독자에게 ① 정리된 아카이브 ② 직접 잰 실측 데이터 ③ 한국 구매자 관점(발매처·원화 가격·사이즈 팁)을 준다.

## 핵심 원칙 (충돌 시 이 순서로 판단)
1. **Archive** — 모든 콘텐츠는 영구 URL, 구조화된 데이터(브랜드·제품·날짜)를 가진다. 글은 지워지지 않고 `updatedAt`으로 갱신된다.
2. **Magazine** — 레이아웃은 잡지처럼, 깔끔하게. 메인은 대표 글 → UPCOMING DROPS → 사진 피드(ALL / SNEAKERS / STREETWEAR) (2026.12.06 합의, Hypebeast 구조를 오마주하되 표현은 and one 것으로).
3. **Street** — 과감한 타이포, 흑백 대비, 브랜드 문화 맥락.
4. **소규모 운영 가능성** — 운영자(Owner, GitHub `sean1027lee-hub`) 1명 + 콘텐츠 에디터 2명. 코드 수정·리뷰·머지·커밋 승인은 **운영자만** 한다. 에디터는 `/admin`에서 기사만 쓴다. 기능이 글 쓰는 시간을 늘리면 만들지 않는다. 글 하나 발행이 15분 이내 작업(초안 제외)이어야 한다.

## 스택
Astro(최신 안정판) · TypeScript strict · MDX · Content Collections(`src/content.config.ts`, `glob()` 로더, `astro/zod`) · Tailwind · Pagefind · @astrojs/rss · @astrojs/sitemap · pnpm · Cloudflare Pages(정적).
- DB·SSR 도입 금지(별도 합의 전까지).
- CMS는 **Git 기반 Sveltia CMS만** 허용 (2026.12.04 합의). `/admin`에서 GitHub 로그인 → 편집은 저장소 파일로 저장되고, **운영자 승인(PR 머지) 후에만** 사이트에 반영된다. 서버·DB·별도 로그인 시스템은 만들지 않는다. → `docs/ADMIN_GUIDE.md`
  - admin이 편집하는 범위는 기사(articles)뿐. 제품·브랜드·모델은 운영자가 코드로 관리한다.
  - CMS에서 기사 삭제는 막는다(영구 URL 원칙). 내릴 때는 `draft: true`(숨기기).
- 새 의존성은 이유를 말하고 확인받는다.
- Astro API는 기억에 의존하지 말고 설치된 버전의 공식 문서 기준으로 작성한다.

## 명령어
- `pnpm dev` / `pnpm build` / `pnpm preview`
- `pnpm check` = `astro check` + 타입 검사 — **커밋 전 build와 check 둘 다 통과 필수**
- 빌드 후 `pagefind --site dist` 가 build 스크립트에 포함되어야 한다.

## 언어·표기
- 본문 한국어, 브랜드·제품·섹션명은 원어 (예: `Nike Air Max 1 '86 OG`, `Stüssy`)
- UI 라벨 영문 대문자 (ARCHIVE, RELEASES, READ)
- 날짜 `2026.12.04`, 가격은 원 통화 + 필요 시 원화 환산(환산 기준일 표기)
- 슬러그: 소문자·하이픈·ASCII (`Stüssy` → `stussy`)

## 반드시 지킬 것 — 저작권·사실·법
- 다른 매체 기사를 복사하거나 직역하지 않는다. 사실만 취해 새로 쓴다. 모든 글에 `sources` 최소 1개, 1차 출처(브랜드 공식, 편집숍 상품 페이지) 우선.
- 이미지: ① 직접 촬영 ② 브랜드 공식 프레스 이미지(크레딧 + 이용조건 확인) ③ 플레이스홀더. 다른 매체 이미지 사용·핫링크 금지.
- 스크래핑·자동 수집 기능을 만들지 않는다.
- 출시일·가격·스타일 코드는 확인된 것만. 모르면 비우고 `TODO`. 샘플 콘텐츠는 `draft: true` + "SAMPLE" 표시.
- 운영자는 독일 거주 → `Impressum`과 `Datenschutz` 페이지를 MVP에 포함. 분석 도구는 쿠키 없는 방식(Cloudflare Web Analytics)만. 문구는 운영자가 최종 확인한다.
- "AND1"(실존 농구 브랜드)과 혼동되는 로고·표기 금지. 표기는 항상 소문자 `and one`.

## 작업 방식
- 큰 작업: 계획 → 확인 → 구현 → build/check 통과 → 기능 단위 커밋(영문 메시지, `feat:` `fix:` `content:`)
- 디자인 작업은 코드 전에 2–3안을 텍스트/간단한 시안으로 제안하고 선택받는다.
- 모든 이미지 alt 필수, 대비 WCAG AA, 모바일 우선(유입 대부분이 인스타그램 모바일).
- 성능 예산: 기사 페이지 Lighthouse Performance 90+, JS 최소화(아일랜드는 필터·검색에만).

## 커스텀 명령
- `/new-article <section> <주제>` — 기사 초안
- `/new-product <브랜드> <모델/컬러웨이>` — 제품(출시) 엔트리
- `/weekly-latest` — THE LATEST 주간 다이제스트 초안

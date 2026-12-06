# Deploy — Cloudflare Pages

저장소는 **비공개 그대로** 둔다. Cloudflare Pages는 비공개 GitHub 저장소를 연결해 빌드할 수 있고, 방문자에게는 빌드 결과(`dist`)만 공개된다.

## 1. 프로젝트 연결 (최초 1회)

> **2026.12.06 — Workers 프로젝트로 만든 경우.** Cloudflare 대시보드에서 Pages 대신 Workers(Workers Builds) 프로젝트로 연결되면
> 배포 명령이 `npx wrangler deploy`가 된다. 저장소의 `wrangler.jsonc`가 `dist`를 정적 파일로만 올리게 한다.
> 이 파일이 없으면 wrangler가 Astro를 SSR(@astrojs/cloudflare)로 자동 변환하다가 빌드가 실패한다.
> - Build command `pnpm build` · Deploy command `npx wrangler deploy` · Worker 이름 `and-one`
> - 주소는 `and-one.<계정>.workers.dev` 형태. 확인 후 `astro.config.mjs`의 `SITE`를 바꾼다.

1. Cloudflare 대시보드 → **Workers & Pages** → Create → **Pages** → *Connect to Git*
2. GitHub 연결 시 이 저장소(`And-One`)에만 접근 권한을 준다.
3. 빌드 설정
   | 항목 | 값 |
   |---|---|
   | Framework preset | Astro |
   | Build command | `pnpm build` |
   | Build output directory | `dist` |
   | Production branch | `main` |
   | Environment variable | `NODE_VERSION` = `22` |
4. 첫 배포 후 주소(`<project>.pages.dev`)를 확인한다.
5. `astro.config.mjs`의 `SITE`와 `public/robots.txt`의 Sitemap 주소를 실제 주소로 바꾼다.

> 공개 전까지는 프로덕션 빌드에 draft(SAMPLE 포함)가 나오지 않으므로 홈이 비어 보이는 것이 정상이다.
> draft까지 보고 싶으면 **Preview 환경**에만 환경 변수 `SHOW_DRAFTS` = `true`를 넣는다. 이 모드는 상단에 PREVIEW 띠를 표시하고 모든 페이지를 noindex로 만든다. Production 환경에는 넣지 않는다.
> Preview 배포(브랜치별 URL)는 검색엔진 노출을 막기 위해 Cloudflare Access로 잠그거나 공유하지 않는다.

## 2. Cloudflare Web Analytics (쿠키 없음)
- 방법 A (권장): Pages 프로젝트 → **Metrics** → Web Analytics **Enable**. 코드 수정 없이 자동 삽입된다.
- 방법 B: Web Analytics에서 사이트를 추가하고 받은 토큰을 Pages 환경 변수 `PUBLIC_CF_ANALYTICS_TOKEN`에 넣는다. (`BaseLayout`이 비콘을 출력)
- 둘 중 **하나만** 쓴다 (중복 집계 방지).

## 3. 검색 등록
- **Google Search Console**: 속성 추가 → *HTML 태그* 방식 → `content` 값을 `PUBLIC_GOOGLE_SITE_VERIFICATION`에 넣고 재배포 → 확인 → Sitemap에 `sitemap-index.xml` 제출.
- **Naver Search Advisor**: 사이트 등록 → *HTML 태그* 방식 → `PUBLIC_NAVER_SITE_VERIFICATION` → 재배포 → 확인 → 요청 > 사이트맵 제출(`sitemap-index.xml`), RSS 제출(`rss.xml`).

## 4. 공개 전 체크리스트 (Phase 3 마지막 항목)
- [ ] 실제 글 5편 `draft: false` + `no` 부여 (`pnpm build`로 확인)
- [ ] Impressum 운영자 정보 입력 (`src/pages/impressum.astro`의 `OPERATOR`)
- [ ] Datenschutz 내용 확인 후 `DRAFT = false`
- [ ] 브랜드 6개 기본 정보 1차 출처 확인 + `sources`
- [ ] `SITE` 주소 / robots.txt 갱신
- [ ] 모바일에서 기사 1편 끝까지 읽어 보기 (인스타 유입 경로)

## 5. 일일 재빌드 (출시 상태 자동 갱신)
출시 상태(UPCOMING → RELEASED)는 빌드 날짜로 계산되므로 하루 한 번 다시 빌드해야 한다.
1. Cloudflare Pages 프로젝트 → Settings → Builds & deployments → **Deploy hooks** → 훅 추가 (브랜치 `main`) → URL 복사
2. GitHub 저장소 → Settings → Secrets and variables → Actions → **New repository secret**
   - Name: `CF_PAGES_DEPLOY_HOOK` / Value: 복사한 URL
3. `.github/workflows/daily-rebuild.yml`이 매일 00:05 KST에 훅을 호출한다. Actions 탭에서 *Run workflow*로 수동 실행해 확인한다.

## 6. CI
`.github/workflows/ci.yml`이 PR과 `main` 푸시마다 `pnpm check` + `pnpm build` + 미리보기 빌드(draft 포함)를 돌린다. 실패하면 머지하지 않는다.

## 7. GitHub Pages 미리보기 (https://seanproj.github.io/And-One/)

실제 공개(Cloudflare Pages) 전까지 링크로 보여주는 미리보기. `.github/workflows/pages.yml`이 main 푸시마다, 그리고 매일 00:05 KST에 배포한다.

- SAMPLE(draft)을 포함하고 전 페이지 `noindex` (`SHOW_DRAFTS=true`).
- 하위 경로 배포라 `SITE_URL`·`BASE_PATH`로 빌드한다. 내부 링크는 반드시 `src/lib/url.ts`의 `url()`을 거친다 (`href="/archive/"` 직접 쓰기 금지).

최초 1회 (운영자):
1. GitHub Pages는 무료 플랜에서 **공개 저장소만** 지원. 저장소를 Public으로 바꾸거나 GitHub Pro 이상이 필요.
2. 저장소 Settings → Pages → Build and deployment → Source: **GitHub Actions**.
3. Actions 탭에서 "Deploy to GitHub Pages" 실행 (또는 main에 푸시).

Cloudflare Pages로 정식 공개하면 이 워크플로는 끄거나 지운다 (같은 글이 두 주소에 생기지 않게).

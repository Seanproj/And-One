# and one — 편집 admin 가이드 (Sveltia CMS)

> 2026.12.04 합의, 2026.12.05 역할 정리. 비용 없음.

| 역할 | 누구 | 하는 일 |
|---|---|---|
| **운영자 (Owner)** | 본인 — GitHub `sean1027lee-hub` | 코드 수정·리뷰·머지는 **운영자만**. 에디터 글 승인(머지)과 공개(번호 부여)도 운영자 |
| **콘텐츠 에디터** (이 문서의 "admin") | 초대받은 2명 | `/admin`에서 워드프로세서처럼 기사 쓰기·고치기·숨기기. 코드와 GitHub 화면은 몰라도 된다 |

에디터가 저장한 글은 **운영자가 승인(머지)한 뒤에만** 사이트에 반영된다.

- 편집 화면 주소: `https://seanproj.github.io/And-One/admin/`
  - Cloudflare Pages로 옮긴 뒤에는 `<정식 주소>/admin/`
- 구조 한 줄: admin이 저장 → GitHub에 **변경 요청(PR)** 생성 → CI가 빌드 검사 → 운영자 머지 → 자동 배포
- 서버·DB·별도 회원 시스템 없음. 로그인은 GitHub 계정으로 한다.

---

## A. 운영자가 처음 한 번 할 일 (약 20분)

### 1. admin 2명을 저장소에 초대

1. GitHub에서 `Seanproj/And-One` → **Settings → Collaborators and teams** → **Add people**.
2. 각 admin의 GitHub 아이디를 입력하고 역할은 **Write**를 고른다.
   - Admin·Maintain 역할은 주지 않는다.
3. admin이 초대 메일에서 수락한다.

### 2. "운영자 승인 없이는 반영 안 됨" 규칙 켜기

Write 권한이 있으면 PR을 스스로 머지할 수 있다. 그래서 아래 규칙이 꼭 필요하다.

1. 저장소의 `.github/CODEOWNERS`가 `* @sean1027lee-hub`로 되어 있는지 확인한다.
   - 모든 파일의 검토자가 운영자라는 뜻이다. 이미 들어 있다.
2. **Settings → Rules → Rulesets → New ruleset → New branch ruleset**에서 아래처럼 설정한다.

   | 항목 | 값 |
   |---|---|
   | Ruleset name | `main 보호` |
   | Enforcement status | **Active** |
   | Bypass list | **Repository admin** 추가 (운영자 본인은 바로 머지 가능) |
   | Target branches | **Include default branch** |
   | Restrict deletions | 체크 |
   | Block force pushes | 체크 |
   | Require a pull request before merging | 체크 → Required approvals **1** · **Require review from Code Owners** 체크 |
   | Require status checks to pass | 체크 → `verify` (CI) 추가 |

3. 확인 방법: admin 계정으로 만든 PR에 "Review required — code owner"가 뜨고, admin 화면에서는 Merge 버튼이 막혀 있으면 된다.

> 조직(Seanproj)의 플랜에 따라 Rulesets 메뉴가 없을 수 있다.
> 그때는 **Settings → Branches → Add branch protection rule**에서 같은 항목을 고른다.
> 그리고 "Do not allow bypassing" 체크는 **해제**해서 운영자가 머지할 수 있게 둔다.

### 3. 조직이 admin의 토큰을 허용하는지 확인

**Seanproj 조직 Settings → Personal access tokens → Settings**에서 확인한다.

- "Allow access via fine-grained personal access tokens"가 **허용**인지 확인한다.
- "Require administrator approval"을 켜 두었다면, admin이 토큰을 만든 뒤 **Pending requests**에서 승인한다.

---

## B. admin이 처음 한 번 할 일 (약 5분) — 로그인 토큰 만들기

지금은 **액세스 토큰**으로 로그인한다. GitHub 버튼 로그인은 D-1에서 따로 켠다.

1. GitHub 오른쪽 위 프로필 → **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**.
2. 아래처럼 설정한다.
   - **Token name:** `and one admin`
   - **Expiration:** 90일 (만료되면 같은 방법으로 다시 만든다)
   - **Resource owner:** `Seanproj`
   - **Repository access:** Only select repositories → `Seanproj/And-One`
   - **Permissions → Repository permissions:**
     - **Contents:** Read and write
     - **Pull requests:** Read and write
     - Metadata(Read)는 자동으로 들어간다.
3. 생성된 토큰(`github_pat_...`)을 복사한다.
4. `/admin/` → **액세스 토큰으로 로그인** → 붙여넣기.
   - 브라우저에 저장되므로 다음부터는 바로 들어간다.

> 토큰은 비밀번호와 같다. 채팅·메일로 보내지 말고, 공용 PC에서는 쓰고 나서 로그아웃한다.

---

## C. admin 사용법 — 기사 쓰기

### 새 기사

1. 왼쪽 **기사(Articles)** → **새로 만들기**.
2. 위에서부터 채운다. 화면의 안내 문구가 규칙이다.

| 항목 | 쓰는 법 |
|---|---|
| 제목 / 영문 제목 | 영문 제목이 **주소**가 된다 (`2026-12-04-stussy-brand-file`). 처음 저장 후에는 주소를 바꿀 수 없다 |
| 한 줄 요약(dek) | 목록·공유 카드에 보이는 문장 |
| 섹션 | 6개 중 하나 |
| 브랜드 / 제품 | 목록에서 고른다. 없는 제품은 운영자에게 요청 (제품·브랜드 등록은 운영자만) |
| 발행일 / 수정일 | 고친 날에는 **수정일**을 바꾼다 |
| 커버 이미지 | 사진 + **대체 텍스트(alt) 필수** + 크레딧. 사진 기준은 `docs/PHOTO_GUIDE.md` |
| 출처 | **최소 1개.** 브랜드 공식·편집숍 상품 페이지 우선. 다른 매체 문장을 옮기지 않는다 |
| 숨기기 | 새 글은 **켜진 상태**가 기본. 공개는 운영자가 결정한다 |
| 번호(no) | 비워 둔다. 운영자가 공개할 때 매긴다 |

3. **본문**은 워드프로세서처럼 쓴다.
   - 굵게, 기울임, 링크, 소제목(H2·H3), 인용, 목록을 쓸 수 있다.
   - **+ 버튼**으로 아래 블록을 넣는다.
     - **이미지:** 넣은 뒤 대체 텍스트를 반드시 쓴다. 크레딧은 이미지 아래 한 줄로 쓴다(예: `Photo: and one`).
     - **구분선**
     - **제품 스펙 카드:** 제품을 고르면 사이트에서 스펙 표로 바뀐다.
     - **실측표:** 운영자가 등록한 실측 데이터를 연결한다.
     - **편집 메모:** 독자에게 안 보이는 메모. TODO를 남길 때 쓴다.
4. **저장** → 화면 위에 "검토 요청"(Draft/In Review) 상태가 뜬다.
   - 이때 GitHub에 PR이 자동으로 생긴다. 사이트에는 아직 반영되지 않는다.
5. 다 썼으면 상태를 **In Review(검토 중)** 로 바꾼다. 운영자에게 알려 주면 끝.

### 기존 기사 고치기

- 목록에서 글을 열어 고치고 **저장**한다. 이것도 PR이 되어 운영자 승인 후에 반영된다.
- 사실을 고쳤다면 **수정일**을 오늘로 바꾼다.

### 기사 내리기 (삭제 대신)

- CMS에는 삭제 버튼이 없다. 한 번 공개된 주소는 영구 보관이 원칙이다.
- 내려야 하면 **숨기기를 켜고** 저장한다. 운영자가 승인하면 사이트에서 빠진다.

### 하지 말 것

- 본문에 `{` `}` `<` `>` 기호를 그대로 쓰지 않는다. 사이트 빌드가 깨진다.
  - 필요하면 괄호 `( )`나 전각 기호를 쓴다.
  - 깨지면 PR에 빨간 ✕(CI 실패)가 뜬다. 운영자가 머지하기 전에 알 수 있다.
- 출시일·가격·스타일 코드는 **확인된 것만** 쓴다. 모르면 비우고 편집 메모에 `TODO`라고 남긴다.
- 다른 매체 사진을 쓰거나 이미지 주소를 링크로 가져오지 않는다.

---

## D. 운영자가 할 일 — 승인

### 승인(반영)

1. GitHub `Pull requests` 탭에 `content: ...` 제목의 PR이 생긴다.
2. 체크(✓ CI build)가 초록색인지 확인한다. 빨간 ✕면 머지하지 말고 admin에게 고쳐 달라고 한다.
3. **Files changed**에서 바뀐 내용을 본다. 원하면 **Review → Approve**를 누른다.
4. **Merge** → 몇 분 뒤 사이트에 반영된다.
5. **공개**는 운영자가 직접 한다. 숨기기를 끄고 번호(no)를 넣는다.
   - 공개 글은 번호가 필수이고, 중복되면 빌드가 실패한다.

### 반려

- PR에 코멘트를 남기거나 **Close**한다. 사이트에는 아무 변화가 없다.

### D-1. (선택) GitHub 버튼 로그인 켜기 — 무료

토큰 만들기가 번거로우면 GitHub 버튼 로그인을 켤 수 있다. Cloudflare Workers 무료 플랜으로 된다.

1. GitHub 조직 Settings → Developer settings → **OAuth Apps → New OAuth App**.
   - 콜백 주소는 다음 단계의 Worker 주소 + `/callback`.
2. `sveltia/sveltia-cms-auth` 저장소의 안내대로 Cloudflare Worker를 배포한다.
   - 환경 변수: `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `ALLOWED_DOMAINS`(사이트 도메인).
3. `public/admin/config.yml`을 아래처럼 바꾼다.
   - `base_url:` 주석을 풀고 Worker 주소를 넣는다.
   - `auth_methods`에 `oauth`를 추가한다. (Claude에게 요청 가능)

### D-2. 유지보수

- Sveltia CMS 버전은 `public/admin/index.html`에 `@5.4.0`으로 고정되어 있다. 올릴 때는 테스트 후 바꾼다.
- 편집 항목(필드)은 `public/admin/config.yml`에 있다.
  - 사이트 데이터 구조(`src/content.config.ts`)를 바꾸면 이 파일도 같이 바꾼다.

---

## E. 알려진 한계

| 한계 | 대응 |
|---|---|
| CMS로 저장하면 글 머리말(frontmatter)의 `# 주석`(TODO 메모)이 사라진다 | TODO는 본문의 **편집 메모** 블록에 남긴다 |
| 본문 이미지에 크레딧 칸이 없다 | 이미지 바로 아래 한 줄로 `Photo: ...` |
| 본문에 `{` `<`가 들어가면 빌드 실패 | PR의 CI가 머지 전에 잡는다 |
| 미리보기 화면은 꺼 두었다(사이트 디자인과 달라 혼란) | 머지 후 실제 사이트에서 확인한다. 또는 운영자가 `pnpm dev`로 본다 |
| 제품·브랜드·모델은 CMS에서 편집 불가 | 운영자가 코드로 관리 (`/new-product`) |
| `/admin/`은 누구나 열 수 있다 | 로그인은 저장소 Write 권한이 있는 사람만 된다. 검색엔진 노출은 막아 두었다(`noindex`, robots.txt) |

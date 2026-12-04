# Claude Code 시작 가이드

## 준비
1. 압축을 푼 `and-one/` 폴더에서 `claude` 실행.
2. 폴더 구성: `CLAUDE.md`(매 세션 자동 로드, 짧게 유지) + `docs/`(필요할 때 읽는 상세 문서) + `.claude/commands/`(슬래시 명령) + `templates/`.

## 첫 프롬프트

```
CLAUDE.md와 docs/ 전체를 읽고, 시작 전에 이해한 내용을 5줄로 요약해줘.
그 다음 docs/ROADMAP.md의 Phase 0을 진행해줘.

- 이 폴더는 비어 있지 않으니(CLAUDE.md, docs/, templates/, .claude/) 기존 파일을 덮어쓰지 않는 방식으로 Astro 프로젝트를 세팅해줘.
- 설치된 Astro 버전을 확인하고 그 버전 공식 문서 기준으로 설정해줘.
- 끝나면 pnpm build / pnpm check 통과 확인 후 첫 커밋.

Phase 0이 끝나면 멈추고, Phase 1 디자인 2–3안을 제안해줘. 코드는 내가 고른 뒤에.
```

## 이후 단계
각 단계는 `docs/ROADMAP.md의 Phase N 진행해줘. 끝나면 체크박스 갱신하고 멈춰.` 로 충분하다.

Phase 2 전에 한 번 더:
```
docs/CONTENT_MODEL.md를 기준으로 스키마를 제안해줘. 실제 기사 3개(브랜드 파일, 실측, 주간 다이제스트)를 가정하고 빠진 필드나 과한 필드가 없는지 먼저 검토해줘.
```

## 평소 운영
```
/new-article product-study Stüssy 8 Ball 후디 FW26 실측
/new-product adidas Samba OG Cloud White
/weekly-latest (이번 주 본 링크들 붙여넣기)
```

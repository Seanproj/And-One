---
description: 새 and one 기사 초안 만들기
argument-hint: <section> <주제 설명>
---

새 기사 초안을 만든다. 입력: $ARGUMENTS

1. 첫 단어를 section slug로 해석한다 (brand-file, sneaker-culture, street-style, collaboration, product-study, the-latest). 맞지 않으면 물어본다.
2. `templates/article-template.mdx`를 복사해 `src/content/articles/YYYY-MM-DD-slug.mdx`로 만든다 (오늘 날짜, 영문 slug).
3. 다루는 제품이 `src/content/products/`에 없으면 `/new-product` 규칙대로 함께 만든다. 브랜드도 같다.
4. 섹션 규칙(`docs/BRIEF.md` 4장)을 따른다. product-study면 `study` 블록과 측정 기준(`docs/MEASURE_GUIDE.md`)을 확인한다.
5. 제목 후보 3개, dek 후보 2개를 제안하고 본문은 소제목 구조만 잡는다. 문장은 내가 쓰거나 요청할 때 쓴다.
6. 사실 정보는 확인된 1차 출처만. 모르면 TODO. 다른 매체 문장 복사·직역 금지.
7. `draft: true`로 두고 `pnpm build` 통과 확인.
8. 마지막에 발행 전 체크리스트 출력: 출처 / 이미지 크레딧 / alt / TODO 남음 여부 / 발행 시 `no`(기존 최대 번호 + 1) 부여.

---
description: 제품(출시) 엔트리 만들기
argument-hint: <브랜드> <모델/컬러웨이>
---

제품 엔트리를 만든다. 입력: $ARGUMENTS

1. `docs/CONTENT_MODEL.md`의 products 스키마를 따른다.
2. 브랜드가 `src/content/brands/`에 없으면 브랜드 초안도 만든다. 협업이면 `collaborators`를 채운다.
3. id(파일명)는 `brand-model-colorway` 형식의 슬러그로 한다.
4. 출시일·가격·스타일코드·발매처는 내가 준 정보나 1차 출처로 확인한 값만 쓴다. 확인 못 한 값은 비우고 `# TODO` 주석. `dateConfidence`를 정확히 표시한다. 날짜가 불확실하면 `release.window`(예: `2027 Spring`)를 쓴다. 가격은 지역별로 `release.prices`에 넣고, 한국 정가가 있으면 KRW로 함께 적는다.
5. 이미지는 경로만 잡고, 크레딧 칸을 비워두지 않는다(모르면 TODO).
6. `pnpm build`로 스키마 검증을 통과하는지 확인한다.

---
description: 제품(출시) 엔트리 만들기
argument-hint: <브랜드> <모델/컬러웨이>
---

제품 엔트리를 만든다. 입력: $ARGUMENTS

1. `docs/CONTENT_MODEL.md`의 products 스키마를 따른다.
2. 브랜드가 `src/content/brands/`에 없으면 브랜드 초안도 만든다. 협업이면 `collaborators`를 채운다.
3. id(파일명)는 `brand-model-colorway` 형식의 슬러그로 한다.
4. 출시일·가격·스타일코드·발매처는 내가 준 정보나 1차 출처로 확인한 값만 쓴다. 확인 못 한 값은 비우고 `# TODO` 주석. `dateConfidence`를 정확히 표시한다. 날짜가 불확실하면 `release.window`(예: `2027 Spring`)를 쓴다. 가격은 지역별로 `release.prices`에 넣고, 한국 정가가 있으면 KRW로 함께 적는다.
5. 공식 컬러명은 `colorway`, 통칭('Space Jam')은 `nickname`에 따로 적는다. 생산국이 확인되면 `madeIn`. 지역마다 발매일·방식(선착순·추첨·매장 한정·앱 드로우)이 다르면 `release.drops`에 적고, 한국(KR) 정보는 있으면 반드시 넣는다. `src/content/models/`에 해당 모델이 있으면 `modelLine`으로 연결한다.
6. 신발 `fit`은 운영자가 직접 신어 본 경우에만 채운다. 추측으로 채우지 않는다.
7. 이미지는 경로만 잡고, 크레딧 칸을 비워두지 않는다(모르면 TODO).
8. `pnpm build`로 스키마 검증을 통과하는지 확인한다.

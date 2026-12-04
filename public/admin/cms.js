/* global CMS */
/**
 * and one 편집 화면 — 본문 속 MDX 블록을 편집기 안에서 안전하게 다루기 위한 컴포넌트.
 * 이 블록들은 사이트에서 src/pages/articles/[id].astro 의 MDX components 로 렌더링된다.
 * 패턴을 바꾸면 기존 기사 본문이 일반 텍스트로 깨질 수 있으니 주의.
 */

// 제품 스펙 카드 — <ProductSpec id="..." />
CMS.registerEditorComponent({
  id: 'product-spec',
  label: '제품 스펙 카드',
  icon: 'sell',
  fields: [
    {
      name: 'id',
      label: '제품',
      widget: 'relation',
      collection: 'products',
      value_field: '{{slug}}',
      display_fields: ['name'],
      search_fields: ['name', 'model', 'styleCode'],
    },
  ],
  pattern: /^<ProductSpec id="(?<id>[^"]*)"\s*\/>$/m,
  toBlock: ({ id }) => `<ProductSpec id="${id ?? ''}" />`,
  toPreview: ({ id }) => `<p><strong>[제품 스펙 카드]</strong> ${id ?? ''}</p>`,
});

// 실측표 — <MeasurementTable id="..." worn="L" />
CMS.registerEditorComponent({
  id: 'measurement-table',
  label: '실측표',
  icon: 'straighten',
  fields: [
    {
      name: 'id',
      label: '제품',
      widget: 'relation',
      collection: 'products',
      value_field: '{{slug}}',
      display_fields: ['name'],
      search_fields: ['name', 'model', 'styleCode'],
    },
    { name: 'worn', label: '착용 사이즈 (강조)', widget: 'string', required: false },
  ],
  pattern: /^<MeasurementTable id="(?<id>[^"]*)"(?: worn="(?<worn>[^"]*)")?\s*\/>$/m,
  toBlock: ({ id, worn }) =>
    `<MeasurementTable id="${id ?? ''}"${worn ? ` worn="${worn}"` : ''} />`,
  toPreview: ({ id, worn }) =>
    `<p><strong>[실측표]</strong> ${id ?? ''}${worn ? ` · 착용 ${worn}` : ''}</p>`,
});

// 편집 메모 — {/* ... */} (사이트에는 보이지 않는 메모. TODO 확인 사항 등)
CMS.registerEditorComponent({
  id: 'editor-note',
  label: '편집 메모 (사이트에 안 보임)',
  icon: 'sticky_note_2',
  mode: 'inline',
  fields: [{ name: 'text', label: '메모', widget: 'string' }],
  pattern: /\{\/\*\s*(?<text>.*?)\s*\*\/\}/,
  toBlock: ({ text }) => `{/* ${(text ?? '').replaceAll('*/', '* /')} */}`,
  toPreview: ({ text }) => `<mark>메모: ${text ?? ''}</mark>`,
});

CMS.init();

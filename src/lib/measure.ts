/** 사이트 전체 공통 측정 부위 (docs/MEASURE_GUIDE.md). 단위 cm. */
export const MEASURE_KEYS = [
  // 상의
  'length',
  'chest',
  'shoulder',
  'sleeve',
  'hem',
  // 하의
  'waist',
  'rise',
  'thigh',
  'inseam',
  'legOpening',
] as const;
export type MeasureKey = (typeof MEASURE_KEYS)[number];

/** 표 머리글용 한글 이름 */
export const MEASURE_LABELS: Record<MeasureKey, string> = {
  length: '총장',
  chest: '가슴단면',
  shoulder: '어깨',
  sleeve: '소매',
  hem: '밑단단면',
  waist: '허리단면',
  rise: '밑위',
  thigh: '허벅지단면',
  inseam: '인심',
  legOpening: '밑단단면',
};

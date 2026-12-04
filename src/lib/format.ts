/** 2026.12.04 — 날짜만 있는 값(YAML/frontmatter의 2026-12-04)은 UTC 자정이므로 UTC로 읽는다. */
export function formatDate(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}.${m}.${d}`;
}

/** 2026-12-04 (datetime 속성용) */
export function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** NO. 0042 — 번호가 없으면(draft) NO. ---- */
export function formatIndex(n?: number): string {
  return n === undefined ? 'NO. ----' : `NO. ${String(n).padStart(4, '0')}`;
}

/** 199000 KRW → ₩199,000 / 150 USD → US$150 */
export function formatPrice(amount: number, currency: string): string {
  return new Intl.NumberFormat('ko-KR', {
    style: 'currency',
    currency,
    maximumFractionDigits: currency === 'KRW' || currency === 'JPY' ? 0 : 2,
    minimumFractionDigits: 0,
  }).format(amount);
}

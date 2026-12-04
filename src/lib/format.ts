/** 2026.12.04 */
export function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}.${m}.${d}`;
}

/** NO. 0042 */
export function formatIndex(n: number): string {
  return `NO. ${String(n).padStart(4, '0')}`;
}

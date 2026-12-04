/**
 * 출시 캘린더 구독 (.ics) — 빌드 때 RELEASES와 같은 데이터로 만든다. 서버·DB 없음.
 * 휴대폰 캘린더에 URL로 구독하면 일일 재빌드 때마다 갱신된다.
 * 날짜가 있는 출시만 종일 일정으로 싣는다 (window만 있는 TBA는 제외).
 */
import type { APIRoute } from 'astro';
import { getEntry } from 'astro:content';
import { CONFIDENCE_LABEL, DROP_METHOD_LABEL, getProducts, productHref } from '../lib/content';
import { formatDate, formatPrice } from '../lib/format';

/** RFC 5545 텍스트 이스케이프 */
const esc = (s: string) =>
  s.replace(/\\/g, '\\\\').replace(/;/g, '\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');

/** 75 옥텟마다 줄 접기 (UTF-8 글자 중간에서 자르지 않는다) */
function fold(line: string): string {
  const enc = new TextEncoder();
  const out: string[] = [];
  let cur = '';
  for (const ch of line) {
    const limit = out.length === 0 ? 75 : 74; // 이어지는 줄은 앞 공백 1옥텟
    if (enc.encode(cur + ch).length > limit) {
      out.push(cur);
      cur = ch;
    } else cur += ch;
  }
  out.push(cur);
  return out.join('\r\n ');
}

const ymd = (d: Date) => d.toISOString().slice(0, 10).replaceAll('-', '');
const nextDay = (d: Date) => new Date(d.getTime() + 86_400_000);

export const GET: APIRoute = async ({ site }) => {
  const products = (await getProducts()).filter((p) => p.data.release?.date);
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//and one//Releases//KO',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:and one — Releases',
    'X-WR-TIMEZONE:Asia/Seoul',
    'REFRESH-INTERVAL;VALUE=DURATION:PT12H',
  ];

  for (const product of products) {
    const p = product.data;
    const r = p.release!;
    const brand = await getEntry(p.brand);
    const link = new URL(productHref(product.id), site).href;
    const desc = [
      `${brand.data.name} · ${CONFIDENCE_LABEL[r.dateConfidence]}`,
      ...(p.styleCode ? [`Style Code ${p.styleCode}`] : []),
      ...r.prices.map(
        (x) => formatPrice(x.amount, x.currency) + (x.region ? ` (${x.region})` : ''),
      ),
      ...r.drops.map((d) =>
        [
          d.region,
          d.date && formatDate(d.date),
          d.time,
          d.method && DROP_METHOD_LABEL[d.method],
          d.retailer,
        ]
          .filter(Boolean)
          .join(' '),
      ),
      link,
    ].join('\n');
    const status = r.dateConfidence === 'confirmed' ? 'CONFIRMED' : 'TENTATIVE';
    lines.push(
      'BEGIN:VEVENT',
      `UID:${product.id}@and-one`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${ymd(r.date!)}`,
      `DTEND;VALUE=DATE:${ymd(nextDay(r.date!))}`,
      `SUMMARY:${esc((r.dateConfidence === 'confirmed' ? '' : '[예정] ') + p.name)}`,
      `DESCRIPTION:${esc(desc)}`,
      `URL:${link}`,
      `STATUS:${status}`,
      'TRANSP:TRANSPARENT',
      'END:VEVENT',
    );
  }
  lines.push('END:VCALENDAR');

  return new Response(lines.map(fold).join('\r\n') + '\r\n', {
    headers: { 'Content-Type': 'text/calendar; charset=utf-8' },
  });
};

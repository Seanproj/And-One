/**
 * 기사 카드 이미지 (Phase 5) — 디자인 2안 CATALOG.
 * 커버 사진(위 60%) + 굵은 룰 + NO. 0042 · SECTION · 날짜 + 제목, 맨 아래 워드마크(소문자 and one).
 *
 * - OG: 1200×630  → /og/<id>.png  (og:image)
 * - IG: 1080×1350 → /ig/<id>.png  (인스타그램 4:5 피드)
 *
 * 빌드 시 satori(레이아웃 → SVG) + resvg(SVG → PNG)로 만든다. 브라우저·외부 네트워크 없음.
 * 폰트는 사이트와 같은 npm 패키지에서 읽는다 (OFL).
 */
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import type { Article } from './content';
import { getSection } from './sections';
import { formatDate, formatIndex } from './format';
import { WORDMARK } from './wordmark';

const require = createRequire(import.meta.url);
const pkgFile = (pkg: string, file: string) =>
  path.join(path.dirname(require.resolve(`${pkg}/package.json`)), file);

const C = { ink: '#0a0a0a', paper: '#fafaf7', signal: '#e10600', muted: '#5c5c57' };

type Font = { name: string; data: Buffer; weight: 400 | 700; style: 'normal' };
let fontsCache: Promise<Font[]> | undefined;
function fonts(): Promise<Font[]> {
  fontsCache ??= (async () => [
    {
      name: 'Pretendard',
      data: await readFile(pkgFile('pretendard', 'dist/public/static/Pretendard-Bold.otf')),
      weight: 700,
      style: 'normal',
    },
    {
      name: 'Pretendard',
      data: await readFile(pkgFile('pretendard', 'dist/public/static/Pretendard-Regular.otf')),
      weight: 400,
      style: 'normal',
    },
    {
      name: 'Anton',
      data: await readFile(pkgFile('@fontsource/anton', 'files/anton-latin-400-normal.woff')),
      weight: 400,
      style: 'normal',
    },
    {
      name: 'JetBrains Mono',
      data: await readFile(
        pkgFile('@fontsource/jetbrains-mono', 'files/jetbrains-mono-latin-700-normal.woff'),
      ),
      weight: 700,
      style: 'normal',
    },
  ])();
  return fontsCache;
}

const MIME: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
};

/** astro:assets 이미지의 원본 파일을 data URI로. (빌드 중 ESM 이미지에는 숨은 fsPath가 있다) */
async function coverDataUri(src: ImageMetadata): Promise<string> {
  const fsPath = (src as ImageMetadata & { fsPath?: string }).fsPath;
  if (!fsPath) throw new Error('[and one] card: 커버 원본 경로(fsPath)를 찾을 수 없다.');
  const mime = MIME[path.extname(fsPath).toLowerCase()];
  if (!mime)
    throw new Error(`[and one] card: 지원하지 않는 커버 형식 "${fsPath}" (jpg·png·webp·gif)`);
  return `data:${mime};base64,${(await readFile(fsPath)).toString('base64')}`;
}

const wordmarkUri = `data:image/svg+xml;base64,${Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${WORDMARK.viewBox}"><path fill="${C.ink}" d="${WORDMARK.path}"/></svg>`,
).toString('base64')}`;

/* satori는 React 없이 { type, props } 객체를 받는다 */
type Node = { type: string; props: Record<string, unknown> };
const h = (type: string, style: Record<string, unknown>, ...children: (Node | string)[]): Node => ({
  type,
  props: { style: { display: 'flex', ...style }, children },
});

export const CARD_SIZES = {
  og: { width: 1200, height: 630 },
  ig: { width: 1080, height: 1350 },
} as const;
export type CardKind = keyof typeof CARD_SIZES;

export async function renderCard(article: Article, kind: CardKind): Promise<Buffer> {
  const { width, height } = CARD_SIZES[kind];
  const a = article.data;
  const section = getSection(a.section);
  const ig = kind === 'ig';

  const photoH = Math.round(height * 0.6);
  const pad = ig ? 64 : 48;
  const s = ig
    ? { meta: 26, title: 64, dek: 30, brand: 40, lines: 3 }
    : { meta: 18, title: 40, dek: 0, brand: 26, lines: 2 };

  const meta = [
    a.draft ? 'SAMPLE' : formatIndex(a.no),
    `${section.no} ${section.label}`,
    formatDate(a.publishedAt),
  ];

  const tree = h(
    'div',
    { width, height, flexDirection: 'column', backgroundColor: C.paper, color: C.ink },
    // 커버 사진
    {
      type: 'img',
      props: {
        src: await coverDataUri(a.cover.src),
        width,
        height: photoH,
        style: { width, height: photoH, objectFit: 'cover' },
      },
    },
    // 굵은 룰
    h('div', { width, height: ig ? 10 : 8, backgroundColor: C.ink }),
    // 본문 블록
    h(
      'div',
      { flex: 1, flexDirection: 'column', padding: `${ig ? 36 : 22}px ${pad}px ${ig ? 44 : 26}px` },
      h(
        'div',
        {
          fontFamily: 'JetBrains Mono',
          fontWeight: 700,
          fontSize: s.meta,
          letterSpacing: '0.08em',
          gap: ig ? 24 : 18,
        },
        h('span', { color: C.signal }, meta[0]!),
        h('span', {}, meta[1]!),
        h('span', { color: C.muted }, meta[2]!),
      ),
      h(
        'div',
        {
          marginTop: ig ? 22 : 12,
          fontFamily: 'Pretendard',
          fontWeight: 700,
          fontSize: s.title,
          lineHeight: 1.22,
          letterSpacing: '-0.02em',
          wordBreak: 'keep-all',
          lineClamp: s.lines,
          display: 'block',
        },
        a.title,
      ),
      ...(s.dek
        ? [
            h(
              'div',
              {
                marginTop: 20,
                fontFamily: 'Pretendard',
                fontWeight: 400,
                fontSize: s.dek,
                lineHeight: 1.45,
                color: C.muted,
                wordBreak: 'keep-all',
                lineClamp: 2,
                display: 'block',
              },
              a.dek,
            ),
          ]
        : []),
      // 하단: 소문자 and one (AND1과 혼동되지 않게 항상 소문자)
      h(
        'div',
        { marginTop: 'auto', justifyContent: 'space-between', alignItems: 'flex-end' },
        {
          type: 'img',
          props: {
            src: wordmarkUri,
            width: Math.round((s.brand * WORDMARK.width) / WORDMARK.height),
            height: s.brand,
            style: { display: 'flex' },
          },
        },
        h(
          'span',
          { fontFamily: 'JetBrains Mono', fontWeight: 700, fontSize: s.meta - 2, color: C.muted },
          a.cover.credit,
        ),
      ),
    ),
  );

  const svg = await satori(tree as Parameters<typeof satori>[0], {
    width,
    height,
    fonts: await fonts(),
  });
  return new Resvg(svg, { fitTo: { mode: 'width', value: width } }).render().asPng();
}

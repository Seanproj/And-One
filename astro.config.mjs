// @ts-check
import { defineConfig, envField, fontProviders } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// 배포처별로 빌드 환경 변수로 바꾼다 (docs/DEPLOY.md).
// - Cloudflare (Workers 정적 배포): 기본값 그대로 (루트 배포). 개인 도메인을 연결하면 교체
// - GitHub Pages: SITE_URL=https://seanproj.github.io BASE_PATH=/And-One (.github/workflows/pages.yml)
const SITE = process.env.SITE_URL ?? 'https://and-one.sean1027-lee.workers.dev';
const BASE = process.env.BASE_PATH ?? '/';

export default defineConfig({
  site: SITE,
  base: BASE,
  output: 'static',
  trailingSlash: 'ignore',
  integrations: [
    mdx(),
    sitemap({
      filter: (page) => !page.includes('/styleguide'),
    }),
  ],
  // 폰트는 npm 패키지에서 읽어 자체 호스팅한다.
  // 빌드가 외부 네트워크에 의존하지 않고, 방문자 브라우저도 외부 폰트 서버에 요청하지 않는다 (Datenschutz).
  fonts: [
    {
      // 영문 디스플레이 (헤드라인, 섹션명). OFL.
      provider: fontProviders.npm({ remote: false }),
      name: 'Anton',
      cssVariable: '--font-anton',
      weights: [400],
      styles: ['normal'],
      subsets: ['latin', 'latin-ext'],
      fallbacks: ['Impact', 'Arial Narrow', 'sans-serif'],
      options: { package: '@fontsource/anton' },
    },
    {
      // 메타·번호·날짜·스타일코드. OFL.
      provider: fontProviders.npm({ remote: false }),
      name: 'JetBrains Mono',
      cssVariable: '--font-jetbrains-mono',
      weights: [400, 700],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['ui-monospace', 'monospace'],
      options: { package: '@fontsource/jetbrains-mono' },
    },
    {
      // 한글 제목·본문. 가변 폰트 + 유니코드 범위 분할(필요한 글자 파일만 로드). OFL.
      provider: fontProviders.npm({ remote: false }),
      name: 'Pretendard Variable',
      cssVariable: '--font-pretendard',
      weights: ['45 920'],
      styles: ['normal'],
      fallbacks: ['Apple SD Gothic Neo', 'Malgun Gothic', 'sans-serif'],
      options: {
        package: 'pretendard',
        file: 'dist/web/variable/pretendardvariable-dynamic-subset.css',
      },
    },
  ],
  env: {
    // Cloudflare Pages 환경 변수로 넣는다 (docs/DEPLOY.md). 없으면 해당 태그를 출력하지 않는다.
    schema: {
      // true면 draft(SAMPLE 포함)를 빌드에 포함하고 사이트 전체를 noindex로 만든다. 미리보기 배포 전용.
      SHOW_DRAFTS: envField.boolean({ context: 'server', access: 'public', default: false }),
      PUBLIC_CF_ANALYTICS_TOKEN: envField.string({
        context: 'client',
        access: 'public',
        optional: true,
      }),
      PUBLIC_GOOGLE_SITE_VERIFICATION: envField.string({
        context: 'client',
        access: 'public',
        optional: true,
      }),
      PUBLIC_NAVER_SITE_VERIFICATION: envField.string({
        context: 'client',
        access: 'public',
        optional: true,
      }),
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});

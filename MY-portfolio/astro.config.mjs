import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { satteri } from '@astrojs/markdown-satteri';
import { katexPlugin } from './src/lib/markdown/katex.mjs';

const siteUrl =
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : undefined) ||
  'https://vijay-fulwariya.vercel.app';

function hasPublishedWriting() {
  try {
    const dir = join(process.cwd(), 'src/content/writing');
    const files = readdirSync(dir).filter((f) => f.endsWith('.md') && !f.startsWith('_'));
    return files.some((file) => {
      const content = readFileSync(join(dir, file), 'utf-8');
      return /^draft:\s*false\s*$/m.test(content);
    });
  } catch {
    return false;
  }
}

const writingPublished = hasPublishedWriting();

export default defineConfig({
  site: siteUrl,
  output: 'static',
  integrations: [
    sitemap({
      filter: (page) => (writingPublished ? true : !page.includes('/writing')),
    }),
  ],
  markdown: {
    processor: satteri({
      features: {
        math: true,
      },
      mdastPlugins: [katexPlugin()],
    }),
    shikiConfig: {
      theme: 'github-light',
      wrap: false,
    },
  },
});

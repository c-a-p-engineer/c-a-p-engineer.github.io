import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// AI/retrieval alternates complement canonical HTML pages; keep only the HTML URLs in the search sitemap.
const isHumanCanonicalPage = (page) =>
  !page.endsWith('.md') &&
  !page.endsWith('/llms.txt') &&
  !page.endsWith('/rss.xml') &&
  !page.endsWith('/atom.xml') &&
  !/\/(?:search|404)(?:\/|\.html)?$/.test(new URL(page).pathname);

export default defineConfig({
  site: 'https://c-a-p-engineer.github.io',
  output: 'static',
  integrations: [sitemap({ filter: isHumanCanonicalPage })],
  markdown: { shikiConfig: { theme: 'github-dark' } },
});

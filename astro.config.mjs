import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// AI/retrieval alternates complement canonical HTML pages; keep only the HTML URLs in the search sitemap.
const redirects = {
  '/techbook21-four-books-2026/': '/books/',
  '/techbookfest21-new-books/': '/books/',
};
const isHumanCanonicalPage = (page) =>
  !Object.keys(redirects).includes(new URL(page).pathname.replace(/\/?$/, '/')) &&
  !/\/page\/\d+\/?$/.test(new URL(page).pathname) &&
  !page.endsWith('.md') &&
  !page.endsWith('/llms.txt') &&
  !page.endsWith('/rss.xml') &&
  !page.endsWith('/atom.xml') &&
  !/\/(?:search|404)(?:\/|\.html)?$/.test(new URL(page).pathname);

export default defineConfig({
  site: 'https://c-a-p-engineer.github.io',
  output: 'static',
  redirects,
  integrations: [sitemap({ filter: isHumanCanonicalPage })],
  markdown: { shikiConfig: { theme: 'github-dark' } },
});

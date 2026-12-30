import { copyFile, readFile, writeFile, readdir } from 'node:fs/promises';
import { resolve, join } from 'node:path';

const dist = resolve('dist');
const source = join(dist, 'sitemap-index.xml');
const target = join(dist, 'sitemap.xml');
const site = 'https://c-a-p-engineer.github.io';

function meta(html, attr, key) {
  for (const match of html.matchAll(/<meta\b[^>]*>/gi)) {
    const attrs = Object.fromEntries([...match[0].matchAll(/([\w:-]+)\s*=\s*["']([^"']*)["']/g)].map(m => [m[1].toLowerCase(), m[2]]));
    if (attrs[attr] === key) return attrs.content || '';
  }
  return '';
}

let pages = 0, dated = 0, missingDescription = 0, noindex = 0, missingPage = 0;
const descriptions = new Map();
const sitemapFiles = (await readdir(dist)).filter(name => /^sitemap-\d+\.xml$/.test(name));
for (const name of sitemapFiles) {
  const path = join(dist, name);
  const xml = await readFile(path, 'utf8');
  let output = '';
  let cursor = 0;
  for (const match of xml.matchAll(/<url(?:\s[^>]*)?>[\s\S]*?<\/url>/g)) {
    let entry = match[0];
    output += xml.slice(cursor, match.index);
    cursor = match.index + entry.length;
    const loc = entry.match(/<loc>([^<]+)<\/loc>/)?.[1];
    if (loc) {
      const url = new URL(loc.replaceAll('&amp;', '&'));
      if (url.origin === site) {
        pages++;
        const pathname = decodeURIComponent(url.pathname);
        const htmlPath = join(dist, pathname.endsWith('/') ? pathname + 'index.html' : pathname + '/index.html');
        try {
          const html = await readFile(htmlPath, 'utf8');
          const description = meta(html, 'name', 'description');
          if (!description.trim()) missingDescription++;
          else descriptions.set(description, (descriptions.get(description) || 0) + 1);
          if (/\bnoindex\b/i.test(meta(html, 'name', 'robots'))) noindex++;
          const date = meta(html, 'property', 'article:modified_time') || meta(html, 'property', 'article:published_time');
          if (date && Number.isFinite(Date.parse(date))) {
            const lastmod = '<lastmod>' + new Date(date).toISOString() + '</lastmod>';
            entry = entry.includes('<lastmod>') ? entry.replace(/<lastmod>[^<]*<\/lastmod>/, lastmod) : entry.replace('</url>', lastmod + '</url>');
            dated++;
          }
        } catch (error) {
          if (error?.code !== 'ENOENT') throw error;
          missingPage++;
          console.warn('SEO audit: sitemap URL has no matching HTML:', loc);
        }
      }
    }
    output += entry;
  }
  output += xml.slice(cursor);
  await writeFile(path, output);
}
await copyFile(sitemapFiles.length === 1 ? join(dist, sitemapFiles[0]) : source, target);
if (noindex || missingPage) throw new Error("Sitemap contains noindex or missing URL");
const duplicateDescriptions = [...descriptions.values()].filter(n => n > 1).reduce((sum, n) => sum + n, 0);
console.log('Created sitemap alias: dist/sitemap.xml');
console.log(JSON.stringify({ seoAudit: { pages, dated, missingDescription, duplicateDescriptions, noindex, missingPage } }));

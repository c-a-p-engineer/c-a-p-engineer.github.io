import { copyFile, readFile, writeFile, readdir } from 'node:fs/promises';
import { resolve, join, sep } from 'node:path';

const dist = resolve('dist');
const source = join(dist, 'sitemap-index.xml');
const target = join(dist, 'sitemap.xml');
const site = 'https://c-a-p-engineer.github.io';


const imageMetadata = new Map();
const sharp = await import('sharp').then(module => module.default).catch(() => undefined);
let lazyImages = 0, dimensionedImages = 0;
async function normalizeArticleImages(html, pageUrl) {
  const article = html.match(/<article\b[^>]*>[\s\S]*?<\/article>/i);
  if (!article) return html;
  const images = [...article[0].matchAll(/<img\b[^>]*>/gi)];
  let output = '', cursor = 0;
  for (const [i, match] of images.entries()) {
    output += article[0].slice(cursor, match.index);
    cursor = match.index + match[0].length;
    let tag=match[0];
    const add = (key,value) => { tag=tag.replace(/\s*\/?\s*>$/, ' '+key+'="'+value+'">'); };
    const has=key=>new RegExp('\\s'+key+'\\s*=','i').test(tag);
    if (i>0 && !has('loading')) { add('loading','lazy'); lazyImages++; }
    if (!has('decoding')) add('decoding','async');
    const src=tag.match(/\ssrc=["']([^"']+)["']/i)?.[1];
    if (sharp && src && (!has('width') || !has('height'))) {
      try {
        const imageUrl=new URL(src.replaceAll('&amp;','&'),pageUrl);
        const file=resolve(dist,'.'+decodeURIComponent(imageUrl.pathname));
        if (imageUrl.origin===site && file.startsWith(dist+sep)) {
          if(!imageMetadata.has(file)) imageMetadata.set(file,sharp(file).metadata().catch(()=>null));
          const data=await imageMetadata.get(file);
          if(data?.width && data?.height) {
            const width=Number(tag.match(/\swidth=["'](\d+)["']/i)?.[1]);
            const height=Number(tag.match(/\sheight=["'](\d+)["']/i)?.[1]);
            if (!has('width') && !has('height')) {add('width',data.width);add('height',data.height);dimensionedImages++;}
            else if (width>0 && !has('height')) {add('height',Math.round(width*data.height/data.width));dimensionedImages++;}
            else if (height>0 && !has('width')) {add('width',Math.round(height*data.width/data.height));dimensionedImages++;}
          }
        }
      }catch{}
    }
    output += tag;
  }
  output += article[0].slice(cursor);
  return html.slice(0,article.index)+output+html.slice(article.index+article[0].length);
}

function meta(html, attr, key) {
  for (const match of html.matchAll(/<meta\b[^>]*>/gi)) {
    const attrs = Object.fromEntries([...match[0].matchAll(/([\w:-]+)\s*=\s*["']([^"']*)["']/g)].map(m => [m[1].toLowerCase(), m[2]]));
    if (attrs[attr] === key) return attrs.content || '';
  }
  return '';
}

// The generated article template owns the one H1. Keep non-identical Markdown
// headings as H2; replace exact title repeats with their original anchor.
// This leaves source Markdown and existing inbound heading fragments intact.
function normalizeArticleHeadings(html) {
  return html.replace(/<article\b[^>]*>[\s\S]*?<\/article>/i, article => {
    let title, seen = 0;
    const plain = text => text.replace(/<[^>]*>/g, '').replace(/\s+/g, '');
    return article.replace(/<h1(?=[\s>])([^>]*)>([\s\S]*?)<\/h1>/gi, (full, attrs, body) => {
      if (seen++ === 0) { title = plain(body); return full; }
      if (title === plain(body) && !/<a\b/i.test(body)) {
        removedTitleHeadings++;
        const id = attrs.match(/\bid=(?:"[^"]*"|'[^']*')/i)?.[0];
        return id ? '<span ' + id + ' aria-hidden="true"></span>' : '';
      }
      demotedTitleHeadings++;
      return '<h2' + attrs + '>' + body + '</h2>';
    });
  });
}
let removedTitleHeadings = 0, demotedTitleHeadings = 0;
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
          let html = await readFile(htmlPath, 'utf8');
          if (meta(html, 'property', 'og:type') === 'article') {
            const normalized = await normalizeArticleImages(normalizeArticleHeadings(html),url);
            if (normalized !== html) await writeFile(htmlPath, normalized);
            html = normalized;
          }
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
console.log(JSON.stringify({ seoAudit: { pages, dated, missingDescription, duplicateDescriptions, noindex, missingPage, removedTitleHeadings, demotedTitleHeadings, lazyImages, dimensionedImages } }));

"""Audit the generated static site without third-party dependencies."""
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit
from xml.etree import ElementTree
import json

ROOT = Path("dist")
ORIGIN = "https://c-a-p-engineer.github.io"
# These are independently deployed GitHub Pages projects rather than this blog.
PROJECTS = ("/bunshouken-trainer/", "/kids-learning/", "/certification-study/",
            "/worlds-at-rest/", "/tsuzuri-harness/", "/zundamotion/")

class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.h1 = 0
        self.canonical = []
        self.descriptions = []
        self.images = []
        self.links = []
        self.has_main = False
        self.noindex = False
        self.script = False
        self.json_ld = []
        self.title = ""
        self.in_title = False
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "h1": self.h1 += 1
        if tag == "main" and a.get("id") == "main-content": self.has_main = True
        if tag == "link" and a.get("rel") == "canonical": self.canonical.append(a.get("href"))
        if tag == "meta" and a.get("name") == "description": self.descriptions.append(a.get("content") or "")
        if tag == "meta" and a.get("name") == "robots": self.noindex = "noindex" in a.get("content", "")
        if tag == "meta" and a.get("property") == "og:image": self.images.append(a.get("content") or "")
        if tag == "img" and a.get("src"): self.images.append(a["src"])
        if tag == "a" and a.get("href"): self.links.append(a["href"])
        if tag == "script" and a.get("type") == "application/ld+json": self.script = True
        if tag == "title": self.in_title = True
    def handle_endtag(self, tag):
        if tag == "script": self.script = False
        if tag == "title": self.in_title = False
    def handle_data(self, data):
        if self.script: self.json_ld.append(data)
        if self.in_title: self.title += data

def file_for(path):
    path = ROOT / unquote(path).lstrip("/")
    return path / "index.html" if path.is_dir() else path

tree = ElementTree.parse(ROOT / "sitemap.xml").getroot()
namespace = "{http://www.sitemaps.org/schemas/sitemap/0.9}"
# Current site has a flat sitemap; accept a future valid sitemap index too.
if tree.tag == namespace + "sitemapindex":
    urls = []
    for entry in tree.iter(namespace + "loc"):
        urls.extend(x.text for x in ElementTree.parse(file_for(urlsplit(entry.text).path)).getroot().iter(namespace + "loc"))
else:
    urls = [x.text for x in tree.iter(namespace + "loc")]
errors, unresolved = [], set()
titles, descriptions = Counter(), Counter()
if len(set(urls)) != len(urls): errors.append("duplicate sitemap URL")
for url in urls:
    split = urlsplit(url)
    if f"{split.scheme}://{split.netloc}" != ORIGIN:
        errors.append(f"unexpected sitemap domain: {url}"); continue
    file = file_for(split.path)
    if not file.is_file():
        errors.append(f"sitemap page missing: {url}"); continue
    page = Page()
    page.feed(file.read_text(encoding="utf-8"))
    if page.canonical != [url]: errors.append(f"canonical mismatch: {url}")
    if page.noindex or page.h1 != 1: errors.append(f"noindex or H1 mismatch: {url}")
    if not page.has_main or "#main-content" not in page.links: errors.append(f"missing skip target: {url}")
    if not page.title.strip() or not page.descriptions or not page.descriptions[0].strip(): errors.append(f"missing metadata: {url}")
    titles[page.title.strip()] += 1
    descriptions[page.descriptions[0] if page.descriptions else ""] += 1
    for script in page.json_ld:
        try: json.loads(script)
        except (TypeError, ValueError): errors.append(f"invalid JSON-LD: {url}")
    for image in page.images:
        parsed = urlsplit(urljoin(url, image))
        if parsed.netloc == split.netloc and not file_for(parsed.path).is_file():
            errors.append(f"missing local image: {url} -> {parsed.path}")
    for link in page.links:
        parsed = urlsplit(urljoin(url, link))
        if parsed.netloc == split.netloc and not file_for(parsed.path).exists() and not parsed.path.startswith(PROJECTS):
            unresolved.add((url, parsed.path))
print(json.dumps({"urls":len(urls), "errors":len(errors), "duplicate_titles":sum(n for n in titles.values() if n>1),
                  "duplicate_descriptions":sum(n for n in descriptions.values() if n>1), "unresolved_links":len(unresolved)},ensure_ascii=False))
for error in errors: print(error)
for source, dest in sorted(unresolved): print(f"Review unresolved link: {source} -> {dest}")
if errors: raise SystemExit(1)

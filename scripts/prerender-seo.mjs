import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildCategorySeo,
  buildCountrySeo,
  buildHomeSeo,
  buildNotFoundSeo,
  buildProgramSeo,
  serializeJsonLd,
} from '../src/utils/seo.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const DEFAULT_LANG = 'ar';

function readJson(relPath) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, relPath), 'utf8'));
}

function escapeAttr(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtmlText(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * Remove existing SEO tags managed by Batch 2 so replacement never duplicates tags.
 * All Vite-generated asset tags, favicons, preconnects, font preload, and body remain untouched.
 */
function stripManagedSeoTags(html) {
  return html
    .replace(/\s*<title>[\s\S]*?<\/title>/gi, '')
    .replace(/\s*<meta\s+[^>]*name=["'](?:description|robots|twitter:card|twitter:title|twitter:description|twitter:image|twitter:image:alt)["'][^>]*\/?>/gi, '')
    .replace(/\s*<meta\s+[^>]*property=["']og:(?:title|description|type|url|site_name|locale|image|image:width|image:height|image:alt)["'][^>]*\/?>/gi, '')
    .replace(/\s*<link\s+[^>]*rel=["']canonical["'][^>]*\/?>/gi, '')
    .replace(/\s*<link\s+[^>]*id=["']ttt-hero-preload["'][^>]*\/?>/gi, '')
    .replace(/\s*<script\s+[^>]*type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>/gi, '');
}

function buildSeoHeadTags(seo) {
  const lines = [
    `    <title>${escapeHtmlText(seo.title)}</title>`,
    `    <meta name="description" content="${escapeAttr(seo.description)}" />`,
    `    <meta name="robots" content="${escapeAttr(seo.robots)}" />`,
  ];

  if (seo.canonical) {
    lines.push(`    <link rel="canonical" href="${escapeAttr(seo.canonical)}" />`);
  }

  lines.push(`    <meta property="og:title" content="${escapeAttr(seo.title)}" />`);
  lines.push(`    <meta property="og:description" content="${escapeAttr(seo.description)}" />`);
  lines.push(`    <meta property="og:type" content="${escapeAttr(seo.ogType || 'website')}" />`);
  if (seo.ogUrl) {
    lines.push(`    <meta property="og:url" content="${escapeAttr(seo.ogUrl)}" />`);
  }
  lines.push(`    <meta property="og:site_name" content="${escapeAttr(seo.ogSiteName)}" />`);
  lines.push(`    <meta property="og:locale" content="${escapeAttr(seo.ogLocale)}" />`);
  lines.push(`    <meta property="og:image" content="${escapeAttr(seo.ogImage)}" />`);
  if (
    Number.isInteger(seo.ogImageWidth) &&
    seo.ogImageWidth > 0 &&
    Number.isInteger(seo.ogImageHeight) &&
    seo.ogImageHeight > 0
  ) {
    lines.push(`    <meta property="og:image:width" content="${seo.ogImageWidth}" />`);
    lines.push(`    <meta property="og:image:height" content="${seo.ogImageHeight}" />`);
  }
  lines.push(`    <meta property="og:image:alt" content="${escapeAttr(seo.ogImageAlt)}" />`);

  lines.push(`    <meta name="twitter:card" content="summary_large_image" />`);
  lines.push(`    <meta name="twitter:title" content="${escapeAttr(seo.title)}" />`);
  lines.push(`    <meta name="twitter:description" content="${escapeAttr(seo.description)}" />`);
  lines.push(`    <meta name="twitter:image" content="${escapeAttr(seo.ogImage)}" />`);
  lines.push(`    <meta name="twitter:image:alt" content="${escapeAttr(seo.twitterImageAlt || seo.ogImageAlt)}" />`);

  if (seo.jsonLd) {
    lines.push(
      `    <script id="ttt-jsonld" type="application/ld+json">${serializeJsonLd(seo.jsonLd)}</script>`
    );
  }

  return lines.join('\n');
}

function stampHtml(baseHtml, seo, extraHeadTags = '') {
  const cleaned = stripManagedSeoTags(baseHtml);
  const seoBlock = extraHeadTags ? `${buildSeoHeadTags(seo)}\n${extraHeadTags}` : buildSeoHeadTags(seo);
  const vpRegex = /(<meta\s+name=["']viewport["'][^>]*\/?>)/i;
  if (!vpRegex.test(cleaned)) {
    throw new Error('Could not locate viewport meta tag in dist/index.html');
  }
  return cleaned.replace(vpRegex, `$1\n${seoBlock}`);
}

function writeRouteHtml(relOutPath, html) {
  const absOut = path.join(DIST, relOutPath);
  fs.mkdirSync(path.dirname(absOut), { recursive: true });
  fs.writeFileSync(absOut, html, 'utf8');
}

function main() {
  const baseIndexPath = path.join(DIST, 'index.html');
  if (!fs.existsSync(baseIndexPath)) {
    throw new Error('dist/index.html not found. Run vite build first.');
  }
  const baseHtml = fs.readFileSync(baseIndexPath, 'utf8');

  const destinations = readJson('src/data/destinations.json');
  const countries = readJson('src/data/countries.json');
  const programs = readJson('src/data/programs.json');
  const translations = readJson('src/i18n/translations.json');
  const t = translations[DEFAULT_LANG];

  const publishedPrograms = programs.filter((p) => p.status === 'published');
  const routes = [];

  // 1. Homepage
  routes.push({
    route: '/',
    group: 'substantial',
    outFile: 'index.html',
    seo: buildHomeSeo(t, DEFAULT_LANG),
  });

  // 2. Category pages (4)
  for (const cat of destinations) {
    routes.push({
      route: `/destinations/${cat.id}/`,
      group: 'substantial',
      outFile: path.posix.join('destinations', cat.id, 'index.html'),
      seo: buildCategorySeo(cat, t, DEFAULT_LANG),
    });
  }

  // 3. Country pages (1 active substantial + 20 Coming Soon noindex)
  for (const country of countries) {
    const category = destinations.find((c) => c.id === country.category);
    if (!category) continue;
    const countryPrograms = publishedPrograms.filter(
      (p) => p.country === country.id && p.category === country.category
    );
    routes.push({
      route: `/destinations/${category.id}/${country.id}/`,
      group: countryPrograms.length > 0 ? 'substantial' : 'coming-soon',
      outFile: path.posix.join('destinations', category.id, country.id, 'index.html'),
      seo: buildCountrySeo(category, country, countryPrograms, t, DEFAULT_LANG),
    });
  }

  // 4. Published program pages (2)
  for (const program of publishedPrograms) {
    const category = destinations.find((c) => c.id === program.category);
    const country = countries.find(
      (c) => c.id === program.country && c.category === program.category
    );
    if (!category || !country) continue;
    routes.push({
      route: `/destinations/${category.id}/${country.id}/${program.id}/`,
      group: 'substantial',
      outFile: path.posix.join('destinations', category.id, country.id, program.id, 'index.html'),
      seo: buildProgramSeo(category, country, program, t, DEFAULT_LANG),
    });
  }

  // 5. Static 404.html fallback (head-only NotFound metadata, noindex, no canonical)
  routes.push({
    route: '/404.html',
    group: 'not-found',
    outFile: '404.html',
    seo: buildNotFoundSeo(t, DEFAULT_LANG),
  });

  // Stamp and write all route HTML files (preload homepage hero strictly on "/")
  for (const entry of routes) {
    const extraHead =
      entry.route === '/'
        ? '    <link id="ttt-hero-preload" rel="preload" as="image" href="/assets/hero/home-hero.webp" fetchpriority="high" />'
        : '';
    writeRouteHtml(entry.outFile, stampHtml(baseHtml, entry.seo, extraHead));
  }

  // Persist route manifest in memory? Write stdout summary only (keeps dist clean of extra metadata JSON!)
  const counts = {
    substantial: routes.filter((r) => r.group === 'substantial').length,
    comingSoon: routes.filter((r) => r.group === 'coming-soon').length,
    notFound: routes.filter((r) => r.group === 'not-found').length,
    total: routes.length,
  };
  console.log(`[prerender-seo] Generated ${counts.total} HTML files (${counts.substantial} substantial, ${counts.comingSoon} coming-soon, ${counts.notFound} 404 fallback).`);
}

main();

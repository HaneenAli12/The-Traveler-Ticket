import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE_ORIGIN, VERIFIED_OG_IMAGES } from '../src/utils/seo.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');

function readJson(relPath) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, relPath), 'utf8'));
}

function countTag(html, regex) {
  return (html.match(regex) || []).length;
}

function extractAttr(html, regex) {
  const m = html.match(regex);
  return m ? m[1] : null;
}

function assert(cond, msg, errors) {
  if (!cond) errors.push(msg);
}

function main() {
  const destinations = readJson('src/data/destinations.json');
  const countries = readJson('src/data/countries.json');
  const programs = readJson('src/data/programs.json');
  const published = programs.filter((p) => p.status === 'published');

  const expected = [];
  expected.push({ route: '/', file: 'index.html', robots: 'index, follow', expectCanonical: true, expectOgUrl: true, expectLd: true, ldTypes: ['Organization', 'WebSite'] });
  for (const cat of destinations) {
    expected.push({ route: `/destinations/${cat.id}/`, file: `destinations/${cat.id}/index.html`, robots: 'index, follow', expectCanonical: true, expectOgUrl: true, expectLd: true, ldTypes: ['BreadcrumbList'] });
  }
  for (const c of countries) {
    const progs = published.filter((p) => p.country === c.id && p.category === c.category);
    const active = progs.length > 0;
    expected.push({
      route: `/destinations/${c.category}/${c.id}/`,
      file: `destinations/${c.category}/${c.id}/index.html`,
      robots: active ? 'index, follow' : 'noindex, follow',
      expectCanonical: active,
      expectOgUrl: true,
      expectLd: active,
      ldTypes: active ? ['BreadcrumbList'] : [],
    });
  }
  for (const p of published) {
    expected.push({
      route: `/destinations/${p.category}/${p.country}/${p.id}/`,
      file: `destinations/${p.category}/${p.country}/${p.id}/index.html`,
      robots: 'index, follow',
      expectCanonical: true,
      expectOgUrl: true,
      expectLd: true,
      ldTypes: ['BreadcrumbList', 'TouristTrip'],
    });
  }
  expected.push({ route: '/404.html', file: '404.html', robots: 'noindex, follow', expectCanonical: false, expectOgUrl: false, expectLd: false, ldTypes: [] });

  const errors = [];
  const seenTitles = new Map();
  const homeHtml = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
  const homeOgTitle = extractAttr(homeHtml, /property="og:title"\s+content="([^"]*)"/);
  const homeScripts = (homeHtml.match(/<script[^>]*src="\/assets\/[^"]+"[^>]*>/g) || []);
  assert(homeScripts.length > 0, 'dist/index.html missing Vite entry script', errors);

  const matrix = [];

  for (const item of expected) {
    const abs = path.join(DIST, item.file);
    assert(fs.existsSync(abs), `Missing prerendered file: ${item.file}`, errors);
    if (!fs.existsSync(abs)) continue;

    const html = fs.readFileSync(abs, 'utf8');
    // Tag multiplicity checks
    assert(countTag(html, /<title>/gi) === 1, `${item.file}: expected exactly 1 <title>`, errors);
    assert(countTag(html, /name="description"/gi) === 1, `${item.file}: expected exactly 1 description`, errors);
    assert(countTag(html, /name="robots"/gi) === 1, `${item.file}: expected exactly 1 robots`, errors);
    assert(countTag(html, /rel="canonical"/gi) === (item.expectCanonical ? 1 : 0), `${item.file}: canonical count mismatch`, errors);
    assert(countTag(html, /property="og:title"/gi) === 1, `${item.file}: og:title count != 1`, errors);
    assert(countTag(html, /property="og:description"/gi) === 1, `${item.file}: og:description count != 1`, errors);
    assert(countTag(html, /property="og:url"/gi) === (item.expectOgUrl ? 1 : 0), `${item.file}: og:url count mismatch`, errors);
    assert(countTag(html, /property="og:image"/gi) === 1, `${item.file}: og:image count != 1`, errors);
    assert(countTag(html, /property="og:image:alt"/gi) === 1, `${item.file}: og:image:alt count != 1`, errors);
    assert(countTag(html, /name="twitter:card"/gi) === 1, `${item.file}: twitter:card count != 1`, errors);
    assert(countTag(html, /name="twitter:image:alt"/gi) === 1, `${item.file}: twitter:image:alt count != 1`, errors);
    assert(countTag(html, /hreflang/gi) === 0, `${item.file}: unexpected hreflang tag`, errors);
    assert(countTag(html, /type="application\/ld\+json"/gi) === (item.expectLd ? 1 : 0), `${item.file}: json-ld count mismatch`, errors);
    assert(html.includes('<div id="root"></div>'), `${item.file}: empty #root container was altered`, errors);
    for (const sc of homeScripts) {
      assert(html.includes(sc), `${item.file}: missing entry script ${sc}`, errors);
    }

    const title = extractAttr(html, /<title>([\s\S]*?)<\/title>/i);
    const desc = extractAttr(html, /name="description"\s+content="([^"]*)"/i);
    const robots = extractAttr(html, /name="robots"\s+content="([^"]*)"/i);
    const canonical = extractAttr(html, /rel="canonical"\s+href="([^"]*)"/i);
    const ogTitle = extractAttr(html, /property="og:title"\s+content="([^"]*)"/i);
    const ogUrl = extractAttr(html, /property="og:url"\s+content="([^"]*)"/i);
    const ogImage = extractAttr(html, /property="og:image"\s+content="([^"]*)"/i);
    const ogImgW = extractAttr(html, /property="og:image:width"\s+content="([^"]*)"/i);
    const ogImgH = extractAttr(html, /property="og:image:height"\s+content="([^"]*)"/i);
    const ogImgAlt = extractAttr(html, /property="og:image:alt"\s+content="([^"]*)"/i);
    const twImgAlt = extractAttr(html, /name="twitter:image:alt"\s+content="([^"]*)"/i);

    assert(robots === item.robots, `${item.file}: robots="${robots}" expected "${item.robots}"`, errors);
    if (item.route !== '/') {
      assert(ogTitle !== homeOgTitle, `${item.file}: leaked homepage og:title onto deep route`, errors);
    }
    if (item.expectCanonical) {
      const wantCanon = `https://thetravelerticket.com${item.route}`;
      assert(canonical === wantCanon, `${item.file}: canonical="${canonical}" expected "${wantCanon}"`, errors);
      assert(canonical && canonical.endsWith('/'), `${item.file}: canonical missing trailing slash (${canonical})`, errors);
    }
    if (item.expectOgUrl) {
      const wantOgUrl = `https://thetravelerticket.com${item.route}`;
      assert(ogUrl === wantOgUrl, `${item.file}: og:url="${ogUrl}" expected "${wantOgUrl}"`, errors);
      assert(ogUrl && ogUrl.endsWith('/'), `${item.file}: og:url missing trailing slash (${ogUrl})`, errors);
    }
    assert(ogImage && ogImage.startsWith(`${SITE_ORIGIN}/assets/`), `${item.file}: non-local/non-apex og:image="${ogImage}"`, errors);
    const ogRelPath = ogImage.replace(SITE_ORIGIN, '');
    const localImgPath = path.join(DIST, ogRelPath.replace(/^\//, ''));
    assert(fs.existsSync(localImgPath), `${item.file}: og:image missing on disk (${ogImage})`, errors);
    const expectedImgMeta = VERIFIED_OG_IMAGES[ogRelPath];
    if (expectedImgMeta) {
      assert(countTag(html, /property="og:image:width"/gi) === 1, `${item.file}: expected 1 og:image:width`, errors);
      assert(countTag(html, /property="og:image:height"/gi) === 1, `${item.file}: expected 1 og:image:height`, errors);
      assert(ogImgW === String(expectedImgMeta.width), `${item.file}: og:image:width="${ogImgW}" expected "${expectedImgMeta.width}"`, errors);
      assert(ogImgH === String(expectedImgMeta.height), `${item.file}: og:image:height="${ogImgH}" expected "${expectedImgMeta.height}"`, errors);
    } else {
      assert(countTag(html, /property="og:image:width"/gi) === 0, `${item.file}: unverified og:image must omit width`, errors);
      assert(countTag(html, /property="og:image:height"/gi) === 0, `${item.file}: unverified og:image must omit height`, errors);
    }
    assert(Boolean(ogImgAlt && ogImgAlt.trim()), `${item.file}: empty og:image:alt`, errors);
    assert(Boolean(twImgAlt && twImgAlt.trim()), `${item.file}: empty twitter:image:alt`, errors);
    assert(ogImgAlt === twImgAlt, `${item.file}: twitter:image:alt does not match og:image:alt`, errors);

    if (seenTitles.has(title)) {
      errors.push(`Duplicate title "${title}" between ${seenTitles.get(title)} and ${item.file}`);
    } else {
      seenTitles.set(title, item.file);
    }

    let ldTypesFound = [];
    if (item.expectLd) {
      const ldRaw = extractAttr(html, /<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/i);
      try {
        const parsed = JSON.parse(ldRaw);
        ldTypesFound = (parsed['@graph'] || [parsed]).map((n) => n['@type']);
        for (const reqType of item.ldTypes) {
          assert(ldTypesFound.includes(reqType), `${item.file}: missing JSON-LD @type ${reqType}`, errors);
        }
        // Verify BreadcrumbList item URLs and TouristTrip.url follow trailing-slash canonical convention
        for (const node of (parsed['@graph'] || [parsed])) {
          if (node['@type'] === 'BreadcrumbList' && Array.isArray(node.itemListElement)) {
            for (const el of node.itemListElement) {
              assert(
                typeof el.item === 'string' && el.item.startsWith('https://thetravelerticket.com/') && el.item.endsWith('/'),
                `${item.file}: BreadcrumbList item URL not trailing-slash apex (${el.item})`,
                errors
              );
            }
          }
          if (node['@type'] === 'TouristTrip') {
            assert(
              node.url === `https://thetravelerticket.com${item.route}` && node.url.endsWith('/'),
              `${item.file}: TouristTrip.url mismatch (${node.url})`,
              errors
            );
          }
        }
        // Guard against forbidden fabricated fields
        const str = JSON.stringify(parsed);
        for (const forbidden of ['"aggregateRating"', '"review"', '"priceValidUntil"', '"departureDate"', '"returnDate"', '"streetAddress"', '"openingHours"', '"geo"', '"offers"']) {
          assert(!str.includes(forbidden), `${item.file}: forbidden JSON-LD key ${forbidden} found`, errors);
        }
        assert(!str.includes('"TravelAgency"'), `${item.file}: unexpected TravelAgency type`, errors);
      } catch (e) {
        errors.push(`${item.file}: invalid JSON-LD (${e.message})`);
      }
    }

    matrix.push({
      route: item.route,
      file: item.file,
      title,
      description: desc,
      canonical: canonical || '—',
      ogUrl: ogUrl || '—',
      robots,
      ogImage,
      ldTypes: ldTypesFound.length ? ldTypesFound.join(', ') : '—',
    });
  }

  // Validate sitemap.xml matches the 8 substantial trailing-slash routes strictly
  const sitemap = fs.readFileSync(path.join(DIST, 'sitemap.xml'), 'utf8');
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const expectedSitemapLocs = expected
    .filter((e) => e.expectCanonical)
    .map((e) => `https://thetravelerticket.com${e.route}`);
  assert(locs.length === 8, `sitemap.xml has ${locs.length} URLs, expected 8`, errors);
  assert(locs.every((u) => u.startsWith('https://thetravelerticket.com/')), 'sitemap contains non-apex or non-HTTPS URL', errors);
  assert(locs.every((u) => u.endsWith('/')), 'sitemap contains URL missing trailing slash', errors);
  assert(locs.every((u) => !u.includes('www.') && !u.includes('?') && !u.includes('#')), 'sitemap contains invalid URL', errors);
  assert(new Set(locs).size === locs.length, 'sitemap contains duplicate URLs', errors);
  for (const want of expectedSitemapLocs) {
    assert(locs.includes(want), `sitemap.xml missing expected canonical URL: ${want}`, errors);
  }
  for (const got of locs) {
    assert(expectedSitemapLocs.includes(got), `sitemap.xml contains unexpected/non-canonical URL: ${got}`, errors);
  }
  assert(fs.existsSync(path.join(DIST, 'robots.txt')), 'dist/robots.txt missing', errors);

  // Check for unexpected duplicate HTML count in dist/
  const allHtml = [];
  const walk = (d) => {
    for (const ent of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, ent.name);
      if (ent.isDirectory()) walk(full);
      else if (ent.name.endsWith('.html')) allHtml.push(path.relative(DIST, full).replace(/\\/g, '/'));
    }
  };
  walk(DIST);
  assert(allHtml.length === expected.length, `dist/ has ${allHtml.length} HTML files, expected ${expected.length}`, errors);

  if (errors.length > 0) {
    console.error('[validate-seo] FAIL:\n' + errors.map((e) => `  - ${e}`).join('\n'));
    process.exit(1);
  }
  console.log(`[validate-seo] PASS: ${matrix.length} HTML files validated, ${locs.length} sitemap URLs verified, 0 errors.`);
  if (process.argv.includes('--json')) {
    console.log(JSON.stringify({ matrix, sitemapLocs: locs }, null, 2));
  }
}

main();

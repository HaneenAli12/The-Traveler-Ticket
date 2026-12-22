import { useEffect } from 'react';
import { serializeJsonLd } from '../utils/seo';

const JSON_LD_ID = 'ttt-jsonld';

function upsertMeta(attrName, attrValue, content) {
  const selector = `meta[${attrName}="${attrValue}"]`;
  const existing = document.head.querySelectorAll(selector);

  if (content === null || content === undefined || content === '') {
    existing.forEach((node) => node.remove());
    return;
  }

  let target = existing[0];
  if (!target) {
    target = document.createElement('meta');
    target.setAttribute(attrName, attrValue);
    document.head.appendChild(target);
  }
  // Remove any accidental duplicates
  for (let i = 1; i < existing.length; i += 1) {
    existing[i].remove();
  }
  target.setAttribute('content', String(content));
}

function upsertCanonical(href) {
  const existing = document.head.querySelectorAll('link[rel="canonical"]');
  if (!href) {
    existing.forEach((node) => node.remove());
    return;
  }

  let target = existing[0];
  if (!target) {
    target = document.createElement('link');
    target.setAttribute('rel', 'canonical');
    document.head.appendChild(target);
  }
  for (let i = 1; i < existing.length; i += 1) {
    existing[i].remove();
  }
  target.setAttribute('href', href);
}

function upsertJsonLd(schema) {
  // Remove any other JSON-LD scripts to prevent stale route schemas
  const allLd = document.head.querySelectorAll('script[type="application/ld+json"]');
  allLd.forEach((node) => {
    if (node.id !== JSON_LD_ID) node.remove();
  });

  const existing = document.getElementById(JSON_LD_ID);
  if (!schema) {
    if (existing) existing.remove();
    return;
  }

  let script = existing;
  if (!script) {
    script = document.createElement('script');
    script.id = JSON_LD_ID;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = serializeJsonLd(schema);
}

/**
 * Safely synchronize document <head> metadata and JSON-LD for the current route.
 * Pass `null` when delegating metadata rendering to a child component (e.g. NotFoundPage).
 */
export function useSeo(seo) {
  useEffect(() => {
    if (!seo) return;

    document.title = seo.title;
    upsertMeta('name', 'description', seo.description);
    upsertMeta('name', 'robots', seo.robots || 'index, follow');
    upsertCanonical(seo.canonical || null);

    upsertMeta('property', 'og:title', seo.title);
    upsertMeta('property', 'og:description', seo.description);
    upsertMeta('property', 'og:type', seo.ogType || 'website');
    upsertMeta('property', 'og:url', seo.ogUrl || null);
    upsertMeta('property', 'og:site_name', seo.ogSiteName);
    upsertMeta('property', 'og:locale', seo.ogLocale);
    upsertMeta('property', 'og:image', seo.ogImage);
    upsertMeta(
      'property',
      'og:image:width',
      Number.isInteger(seo.ogImageWidth) && seo.ogImageWidth > 0 ? seo.ogImageWidth : null
    );
    upsertMeta(
      'property',
      'og:image:height',
      Number.isInteger(seo.ogImageHeight) && seo.ogImageHeight > 0 ? seo.ogImageHeight : null
    );
    upsertMeta('property', 'og:image:alt', seo.ogImageAlt);

    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', seo.title);
    upsertMeta('name', 'twitter:description', seo.description);
    upsertMeta('name', 'twitter:image', seo.ogImage);
    upsertMeta('name', 'twitter:image:alt', seo.twitterImageAlt || seo.ogImageAlt);

    upsertJsonLd(seo.jsonLd || null);
  }, [seo]);
}

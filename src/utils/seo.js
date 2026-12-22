export const SITE_ORIGIN = 'https://thetravelerticket.com';
export const SITE_NAME = 'The Traveler Ticket';
export const DEFAULT_OG_IMAGE_PATH = '/assets/brand/og-cover.webp';
export const LOGO_COLOR_PATH = '/assets/brand/logo-color.png';
export const WHATSAPP_E164 = '+201024940180';
export const BOOKING_EMAIL = 'booking@thetravelerticket.com';
export const INFO_EMAIL = 'info@thetravelerticket.com';

// Official social URLs configured in Footer.jsx.
// Note: TikTok URL is owner-provided and not independently verified live (WAF-gated).
export const SOCIAL_URLS = [
  'https://www.facebook.com/share/1JAvbMjVvu/?mibextid=wwXIfr',
  'https://www.instagram.com/thetravelerticket?avpt=MWU5NWUyazQwcXE4ZA%3D%3D&utm_source=qr',
  'https://youtube.com/@thetravelerticket?si=P4YPcwFSB9phlxuW',
  'https://www.tiktok.com/@the.travelerticket',
];

const OG_LOCALES = {
  ar: 'ar_EG',
  en: 'en_US',
  tr: 'tr_TR',
};

export function getOgLocale(lang) {
  return OG_LOCALES[lang] || OG_LOCALES.ar;
}

/**
 * Normalize a pathname to an apex HTTPS canonical URL with a trailing slash.
 * - Root "/" keeps its single trailing slash: "https://thetravelerticket.com/"
 * - Nested routes always end with "/": "https://thetravelerticket.com/destinations/europe/"
 * - Query strings and hashes are always stripped.
 * - Never derives host from window.location.host.
 */
export function buildCanonicalUrl(pathname = '/') {
  const raw = typeof pathname === 'string' ? pathname : '/';
  const withoutHashOrQuery = raw.split('#')[0].split('?')[0].trim() || '/';
  const ensuredLeading = withoutHashOrQuery.startsWith('/')
    ? withoutHashOrQuery
    : `/${withoutHashOrQuery}`;
  const collapsed = ensuredLeading.replace(/\/{2,}/g, '/');
  if (collapsed === '/') {
    return `${SITE_ORIGIN}/`;
  }
  const withTrailing = collapsed.endsWith('/') ? collapsed : `${collapsed}/`;
  return `${SITE_ORIGIN}${withTrailing}`;
}

/**
 * Convert an approved local asset path (e.g. "/assets/hero/home-hero.jpg") to an absolute apex HTTPS URL.
 * Falls back to DEFAULT_OG_IMAGE_PATH for empty or non-local paths so social tags never leak external redirects.
 */
export function buildLocalAssetUrl(assetPath) {
  if (typeof assetPath !== 'string' || !assetPath.startsWith('/assets/')) {
    return `${SITE_ORIGIN}${DEFAULT_OG_IMAGE_PATH}`;
  }
  const clean = assetPath.split('#')[0].split('?')[0];
  return `${SITE_ORIGIN}${clean}`;
}

export function serializeJsonLd(data) {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

// Verified local OG image metadata (dimensions measured directly from existing files in public/assets/)
export const VERIFIED_OG_IMAGES = {
  '/assets/brand/og-cover.webp': {
    width: 1200,
    height: 630,
    alt: {
      ar: 'شعار The Traveler Ticket الرسمي — تذكرة واحدة وذكريات لا تُنسى',
      en: 'The Traveler Ticket official logo — One Ticket for Lifetime Memories',
      tr: 'The Traveler Ticket resmi logosu — One Ticket for Lifetime Memories',
    },
  },
  '/assets/hero/home-hero.jpg': {
    width: 1366,
    height: 745,
    alt: {
      ar: 'إطلالة جوية على إسطنبول ومضيق البوسفور وبرج الفتاة عند الغروب',
      en: 'Aerial sunset view of Istanbul, the Bosphorus, and Maiden’s Tower',
      tr: 'Gün batımında İstanbul, Boğaz ve Kız Kulesi’nin havadan görünümü',
    },
  },
  '/assets/programs/istanbul-new-year.jpg': {
    width: 2688,
    height: 1512,
    alt: {
      ar: 'ملصق برنامج إسطنبول برأس السنة مع مشهد ثلجي لمسجد أورتاكوي وجسر البوسفور',
      en: 'Istanbul New Year program poster featuring a snowy view of Ortaköy Mosque and the Bosphorus Bridge',
      tr: 'Karlı Ortaköy Camii ve Boğaziçi Köprüsü manzaralı İstanbul Yılbaşı programı afişi',
    },
  },
  '/assets/programs/trabzon-cover.jpg': {
    width: 2720,
    height: 1530,
    alt: {
      ar: 'ملصق برنامج طرابزون والشمال التركي فوق خلفية لجبال خضراء مشجرة',
      en: 'Trabzon and Northern Turkey program poster set over green forested mountains',
      tr: 'Yeşil ormanlık dağlar arka planlı Trabzon ve Kuzey Türkiye programı afişi',
    },
  },
};

export function resolveOgImageMeta(assetPath, lang = 'ar', fallbackAlt = '') {
  const cleanPath =
    typeof assetPath === 'string' && assetPath.startsWith('/assets/')
      ? assetPath.split('#')[0].split('?')[0]
      : DEFAULT_OG_IMAGE_PATH;
  const verified = VERIFIED_OG_IMAGES[cleanPath];
  if (verified) {
    return {
      ogImage: `${SITE_ORIGIN}${cleanPath}`,
      ogImageWidth: verified.width,
      ogImageHeight: verified.height,
      ogImageAlt: verified.alt[lang] || verified.alt.ar,
    };
  }
  return {
    ogImage: `${SITE_ORIGIN}${cleanPath}`,
    ogImageWidth: null,
    ogImageHeight: null,
    ogImageAlt: fallbackAlt || SITE_NAME,
  };
}

export function truncateText(text, maxLen = 160) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (!clean || maxLen <= 0) return '';
  if (clean.length <= maxLen) return clean;
  if (maxLen === 1) return '…';

  const budget = maxLen - 1;
  let cut;
  if (/\s/.test(clean[budget])) {
    cut = clean.slice(0, budget);
  } else {
    const lastSpace = clean.lastIndexOf(' ', budget);
    if (lastSpace > 0 && lastSpace >= Math.floor(budget * 0.5)) {
      cut = clean.slice(0, lastSpace);
    } else {
      // Fall back to hard budget cut to avoid empty or excessively short results on a single long token
      cut = clean.slice(0, budget);
    }
  }

  cut = cut.replace(/[\s,،;؛:\-–—•·/(\[]+$/u, '');
  if (!cut) {
    cut = clean.slice(0, budget).trimEnd();
  }
  if (/[.!?؟]$/u.test(cut)) {
    return cut;
  }
  return `${cut}…`;
}

function localized(obj, lang) {
  if (!obj || typeof obj !== 'object') return '';
  return obj[lang] || obj.ar || obj.en || '';
}

export function buildOrganizationSchema(description) {
  return {
    '@type': 'Organization',
    '@id': `${SITE_ORIGIN}/#organization`,
    name: SITE_NAME,
    url: `${SITE_ORIGIN}/`,
    logo: buildLocalAssetUrl(LOGO_COLOR_PATH),
    description,
    email: BOOKING_EMAIL,
    contactPoint: [
      {
        '@type': 'ContactPoint',
        contactType: 'reservations',
        telephone: WHATSAPP_E164,
        email: BOOKING_EMAIL,
        availableLanguage: ['ar', 'en', 'tr'],
      },
      {
        '@type': 'ContactPoint',
        contactType: 'customer support',
        email: INFO_EMAIL,
        availableLanguage: ['ar', 'en', 'tr'],
      },
    ],
    sameAs: SOCIAL_URLS,
  };
}

export function buildWebSiteSchema(lang = 'ar') {
  return {
    '@type': 'WebSite',
    '@id': `${SITE_ORIGIN}/#website`,
    name: SITE_NAME,
    url: `${SITE_ORIGIN}/`,
    inLanguage: lang,
    publisher: {
      '@id': `${SITE_ORIGIN}/#organization`,
    },
  };
}

export function buildBreadcrumbSchema(items) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: buildCanonicalUrl(item.path),
    })),
  };
}

export function buildTouristTripSchema(program, lang, canonicalUrl, description) {
  const included = Array.isArray(program.included?.[lang])
    ? program.included[lang]
    : Array.isArray(program.included?.ar)
      ? program.included.ar
      : [];

  const schema = {
    '@type': 'TouristTrip',
    name: localized(program.title, lang),
    description,
    url: canonicalUrl,
    image: buildLocalAssetUrl(program.posterImage),
    provider: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: `${SITE_ORIGIN}/`,
    },
  };

  if (included.length > 0) {
    schema.itinerary = {
      '@type': 'ItemList',
      itemListElement: included.map((entry, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: entry,
      })),
    };
  }

  return schema;
}

function wrapGraph(nodes) {
  const valid = nodes.filter(Boolean);
  if (valid.length === 0) return null;
  return {
    '@context': 'https://schema.org',
    '@graph': valid,
  };
}

const HOME_SEO_DESCRIPTIONS = {
  ar: 'The Traveler Ticket تقدم تجارب سفر ورحلات سياحية منظمة إلى وجهات عالمية مميزة، بداية من تركيا وإسطنبول وطرابزون، لتصنع معك ذكريات لا تُنسى.',
  en: 'The Traveler Ticket offers memorable travel experiences, tourism programs, and organized trips to international destinations, starting with Turkey, Istanbul, and Trabzon.',
};

export function buildHomeSeo(t, lang = 'ar') {
  const title = `${SITE_NAME} | ${t.slogan}`;
  const fallbackDesc = t.aboutText.startsWith(SITE_NAME) ? t.aboutText : `${SITE_NAME} — ${t.aboutText}`;
  const description = HOME_SEO_DESCRIPTIONS[lang] || truncateText(fallbackDesc, 160);
  const canonical = buildCanonicalUrl('/');
  const imgMeta = resolveOgImageMeta(DEFAULT_OG_IMAGE_PATH, lang);

  return {
    title,
    description,
    canonical,
    ogUrl: canonical,
    ogType: 'website',
    ogLocale: getOgLocale(lang),
    ogSiteName: SITE_NAME,
    ogImage: imgMeta.ogImage,
    ogImageWidth: imgMeta.ogImageWidth,
    ogImageHeight: imgMeta.ogImageHeight,
    ogImageAlt: imgMeta.ogImageAlt,
    twitterImageAlt: imgMeta.ogImageAlt,
    robots: 'index, follow',
    jsonLd: wrapGraph([
      buildOrganizationSchema(t.aboutText),
      buildWebSiteSchema(lang),
    ]),
  };
}

export function buildCategorySeo(category, t, lang = 'ar') {
  const catName = localized(category.name, lang);
  const preview = localized(category.preview, lang);
  const title = `${catName} | ${SITE_NAME}`;
  const description = truncateText(
    preview
      ? `${t.destTitle}: ${catName} — ${preview} | ${SITE_NAME}`
      : `${t.destTitle}: ${catName} | ${SITE_NAME}`,
    160
  );
  const path = `/destinations/${category.id}/`;
  const canonical = buildCanonicalUrl(path);
  const imgMeta = resolveOgImageMeta(DEFAULT_OG_IMAGE_PATH, lang);

  return {
    title,
    description,
    canonical,
    ogUrl: canonical,
    ogType: 'website',
    ogLocale: getOgLocale(lang),
    ogSiteName: SITE_NAME,
    ogImage: imgMeta.ogImage,
    ogImageWidth: imgMeta.ogImageWidth,
    ogImageHeight: imgMeta.ogImageHeight,
    ogImageAlt: imgMeta.ogImageAlt,
    twitterImageAlt: imgMeta.ogImageAlt,
    robots: 'index, follow',
    jsonLd: wrapGraph([
      buildBreadcrumbSchema([
        { name: t.nav.home, path: '/' },
        { name: catName, path },
      ]),
    ]),
  };
}

export function buildCountrySeo(category, country, publishedPrograms, t, lang = 'ar') {
  const catName = localized(category.name, lang);
  const countryName = localized(country.name, lang);
  const title = `${countryName} | ${SITE_NAME}`;
  const path = `/destinations/${category.id}/${country.id}/`;
  const url = buildCanonicalUrl(path);
  const imgMeta = resolveOgImageMeta(DEFAULT_OG_IMAGE_PATH, lang);
  const hasPublished = Array.isArray(publishedPrograms) && publishedPrograms.length > 0;

  let description;
  if (hasPublished) {
    const separator = lang === 'ar' ? '، ' : ', ';
    const programTitles = publishedPrograms
      .map((p) => localized(p.title, lang))
      .filter(Boolean)
      .join(separator);
    const countLabel =
      lang === 'ar'
        ? `${publishedPrograms.length} برنامج متاح`
        : lang === 'tr'
          ? `${publishedPrograms.length} mevcut program`
          : `${publishedPrograms.length} available ${publishedPrograms.length === 1 ? 'program' : 'programs'}`;
    description = truncateText(
      `${countryName} — ${countLabel}: ${programTitles} | ${SITE_NAME}`,
      160
    );
  } else {
    description = truncateText(`${countryName}: ${t.emptyTitle}. ${t.emptySub}`, 160);
  }

  return {
    title,
    description,
    // Omit canonical on noindex Coming Soon pages to avoid conflicting signals
    canonical: hasPublished ? url : null,
    ogUrl: url,
    ogType: 'website',
    ogLocale: getOgLocale(lang),
    ogSiteName: SITE_NAME,
    ogImage: imgMeta.ogImage,
    ogImageWidth: imgMeta.ogImageWidth,
    ogImageHeight: imgMeta.ogImageHeight,
    ogImageAlt: imgMeta.ogImageAlt,
    twitterImageAlt: imgMeta.ogImageAlt,
    robots: hasPublished ? 'index, follow' : 'noindex, follow',
    jsonLd: hasPublished
      ? wrapGraph([
          buildBreadcrumbSchema([
            { name: t.nav.home, path: '/' },
            { name: catName, path: `/destinations/${category.id}/` },
            { name: countryName, path },
          ]),
        ])
      : null,
  };
}

export function buildProgramSeo(category, country, program, t, lang = 'ar') {
  const catName = localized(category.name, lang);
  const countryName = localized(country.name, lang);
  const cityName = localized(program.city, lang);
  const progTitle = localized(program.title, lang);
  const duration = localized(program.duration, lang);
  const hotel = localized(program.hotel, lang);
  const flight = localized(program.flight, lang);
  const price = localized(program.price, lang);

  const title = `${progTitle} | ${SITE_NAME}`;
  const parts = [cityName, duration, hotel, flight, price].filter(Boolean);
  const description = truncateText(parts.join(' — '), 160);
  const path = `/destinations/${category.id}/${country.id}/${program.id}/`;
  const canonical = buildCanonicalUrl(path);
  const imgMeta = resolveOgImageMeta(program.posterImage, lang, progTitle);

  return {
    title,
    description,
    canonical,
    ogUrl: canonical,
    ogType: 'website',
    ogLocale: getOgLocale(lang),
    ogSiteName: SITE_NAME,
    ogImage: imgMeta.ogImage,
    ogImageWidth: imgMeta.ogImageWidth,
    ogImageHeight: imgMeta.ogImageHeight,
    ogImageAlt: imgMeta.ogImageAlt,
    twitterImageAlt: imgMeta.ogImageAlt,
    robots: 'index, follow',
    jsonLd: wrapGraph([
      buildBreadcrumbSchema([
        { name: t.nav.home, path: '/' },
        { name: catName, path: `/destinations/${category.id}/` },
        { name: countryName, path: `/destinations/${category.id}/${country.id}/` },
        { name: cityName, path },
      ]),
      buildTouristTripSchema(program, lang, canonical, description),
    ]),
  };
}

export function buildNotFoundSeo(t, lang = 'ar') {
  const imgMeta = resolveOgImageMeta(DEFAULT_OG_IMAGE_PATH, lang);
  return {
    title: `${t.notFoundTitle} | ${SITE_NAME}`,
    description: truncateText(t.notFoundSub, 160),
    canonical: null,
    ogUrl: null,
    ogType: 'website',
    ogLocale: getOgLocale(lang),
    ogSiteName: SITE_NAME,
    ogImage: imgMeta.ogImage,
    ogImageWidth: imgMeta.ogImageWidth,
    ogImageHeight: imgMeta.ogImageHeight,
    ogImageAlt: imgMeta.ogImageAlt,
    twitterImageAlt: imgMeta.ogImageAlt,
    robots: 'noindex, follow',
    jsonLd: null,
  };
}

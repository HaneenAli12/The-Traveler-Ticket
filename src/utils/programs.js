import programsData from '../data/programs.json';

export function getPublishedProgramsByCountry(countryId) {
  return programsData.filter(
    (program) => program.country === countryId && program.status === 'published'
  );
}

export function getPublishedProgramCount(countryId) {
  return getPublishedProgramsByCountry(countryId).length;
}

export function formatProgramCount(count, lang) {
  if (count === 0) {
    return {
      text: lang === 'ar' ? 'قريباً' : lang === 'en' ? 'Coming Soon' : 'Yakında',
      active: false
    };
  }

  if (lang === 'ar') {
    if (count === 1) return { text: '1 برنامج متاح', active: true };
    if (count === 2) return { text: '2 برنامج متاح', active: true };
    if (count <= 10) return { text: `${count} برامج متاحة`, active: true };
    return { text: `${count} برنامجاً متاحاً`, active: true };
  }

  if (lang === 'en') {
    return {
      text: count === 1 ? '1 Available Program' : `${count} Available Programs`,
      active: true
    };
  }

  return { text: `${count} Mevcut Program`, active: true };
}

// Derived responsive WebP poster variants mapped from original JPEG paths so
// programs.json, og:image, and SEO validation continue referencing originals cleanly.
const POSTER_WEBP_VARIANTS = {
  '/assets/programs/istanbul-new-year.jpg':
    '/assets/programs/istanbul-new-year-800.webp 800w, /assets/programs/istanbul-new-year-1600.webp 1600w',
  '/assets/programs/trabzon-cover.jpg':
    '/assets/programs/trabzon-cover-800.webp 800w, /assets/programs/trabzon-cover-1600.webp 1600w',
};

export function getPosterWebpSrcSet(posterImage) {
  return POSTER_WEBP_VARIANTS[posterImage] || null;
}

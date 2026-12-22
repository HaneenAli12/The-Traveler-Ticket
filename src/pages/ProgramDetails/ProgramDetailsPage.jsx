import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import destinationsData from '../../data/destinations.json';
import countriesData from '../../data/countries.json';
import programsData from '../../data/programs.json';
import { useLanguage } from '../../i18n/LanguageContext';
import { useSeo } from '../../hooks/useSeo';
import { buildProgramSeo } from '../../utils/seo';
import { buildWhatsAppUrl } from '../../utils/whatsapp';
import { getPosterWebpSrcSet } from '../../utils/programs';
import { WhatsAppIcon } from '../../components/common/Icons';
import GalleryLightbox from '../../components/programs/GalleryLightbox';
import VideoSection from '../../components/programs/VideoSection';
import NotFoundPage from '../NotFound/NotFoundPage';
import styles from './ProgramDetailsPage.module.css';

export default function ProgramDetailsPage() {
  const { categoryId, countryId, programId } = useParams();
  const { lang, t } = useLanguage();

  const category = destinationsData.find((c) => c.id === categoryId);
  const country = countriesData.find((c) => c.id === countryId && c.category === categoryId);
  const program = programsData.find(
    (p) =>
      p.id === programId &&
      p.country === countryId &&
      p.category === categoryId &&
      p.status === 'published'
  );
  const seo = useMemo(
    () => (category && country && program ? buildProgramSeo(category, country, program, t, lang) : null),
    [category, country, program, t, lang]
  );
  useSeo(seo);

  if (!category || !country || !program) return <NotFoundPage />;

  const bookHref = buildWhatsAppUrl(`${program.title[lang]} (${program.price[lang]}) - ${t.bookBtn}`);

  return (
    <div className={styles.programPage} style={{ backgroundImage: `url('${program.backgroundImage || country.backgroundImage}')` }}>
      <div className={styles.scrim} />
      <div className={styles.inner}>
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/">{t.nav.home}</Link>
          <span>/</span>
          <Link to={`/destinations/${category.id}/`}>{category.name[lang]}</Link>
          <span>/</span>
          <Link to={`/destinations/${category.id}/${country.id}/`}>{country.name[lang]}</Link>
          <span>/</span>
          <span>{program.city[lang]}</span>
        </nav>

        <header className={styles.header}>
          <h1>{program.title[lang]}</h1>
          <p>{country.name[lang]} • {program.city[lang]}</p>
        </header>

        {/* 1. Program Cover (Promotional Poster) */}
        <div className={styles.posterWrap}>
          {(() => {
            const webpSrcSet = getPosterWebpSrcSet(program.posterImage);
            return (
              <picture>
                {webpSrcSet && (
                  <source
                    type="image/webp"
                    srcSet={webpSrcSet}
                    sizes="(max-width: 768px) calc(100vw - 36px), 1120px"
                  />
                )}
                <img
                  className={styles.posterImg}
                  src={program.posterImage}
                  alt={program.title[lang]}
                  width={1920}
                  height={1080}
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                />
              </picture>
            );
          })()}
        </div>

        {/* 2. Program Details */}
        <div className={`${styles.glassPanel} ${styles.factsRow}`}>
          <div>
            <div className={styles.factLabel}>{t.priceLbl}</div>
            <div className={styles.factPrice}>{program.price[lang]}</div>
          </div>
          <div>
            <div className={styles.factLabel}>{t.durLbl}</div>
            <div className={styles.factVal}>{program.duration[lang]}</div>
          </div>
          <div>
            <div className={styles.factLabel}>{t.hotelLbl}</div>
            <div className={styles.factVal}>{program.hotel[lang]}</div>
          </div>
          <div>
            <div className={styles.factLabel}>{t.flightLbl}</div>
            <div className={styles.factVal}>{program.flight[lang]}</div>
          </div>
        </div>

        <div className={styles.detailsGrid}>
          <div className={styles.glassPanel}>
            <div className={styles.panelTitle}>{t.incTitle}</div>
            <ul className={`${styles.list} ${styles.listOlive}`}>
              {(program.included[lang] || []).map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>

          <div className={styles.glassPanel}>
            <div className={styles.panelTitle}>{t.notesTitle}</div>
            <ul className={styles.list}>
              {(program.notes[lang] || []).map((note, idx) => (
                <li key={idx}>{note}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* 3. WhatsApp Booking Button #1 */}
        <div className={styles.ctaCenter}>
          <a className="btn-book" href={bookHref} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon />
            <span>{t.bookBtn}</span>
          </a>
        </div>

        {/* 4. Photo Gallery (3 Image Slots + Lightbox) */}
        <section>
          <h2 className={styles.subHeading}>{t.galleryTitle}</h2>
          <GalleryLightbox images={program.gallery} />
        </section>

        {/* 5. Video Section (Unified Reusable Video Component) */}
        <section>
          <h2 className={styles.subHeading}>{t.videoTitle}</h2>
          <VideoSection videos={program.videos} />
        </section>

        {/* 6. Final WhatsApp Booking Button #2 */}
        <div className={styles.ctaCenter}>
          <a className="btn-book" href={bookHref} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon />
            <span>{t.bookBtn}</span>
          </a>
        </div>
      </div>
    </div>
  );
}

import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import destinationsData from '../../data/destinations.json';
import countriesData from '../../data/countries.json';
import { useLanguage } from '../../i18n/LanguageContext';
import { useSeo } from '../../hooks/useSeo';
import { buildCountrySeo } from '../../utils/seo';
import { getPosterWebpSrcSet, getPublishedProgramsByCountry } from '../../utils/programs';
import { buildWhatsAppUrl } from '../../utils/whatsapp';
import { WhatsAppIcon } from '../../components/common/Icons';
import NotFoundPage from '../NotFound/NotFoundPage';
import ResponsiveHeroImage from '../../components/common/ResponsiveHeroImage';
import styles from './CountryPage.module.css';

export default function CountryPage() {
  const { categoryId, countryId } = useParams();
  const { lang, t } = useLanguage();

  const category = destinationsData.find((c) => c.id === categoryId);
  const country = countriesData.find((c) => c.id === countryId && c.category === categoryId);
  const programs = useMemo(
    () => (country ? getPublishedProgramsByCountry(country.id) : []),
    [country]
  );
  const seo = useMemo(
    () => (category && country ? buildCountrySeo(category, country, programs, t, lang) : null),
    [category, country, programs, t, lang]
  );
  useSeo(seo);
  if (!category || !country) return <NotFoundPage />;

  // Group published programs dynamically by city (preserving data order)
  const cityGroups = [];
  const cityIndexMap = new Map();
  for (const program of programs) {
    const cityKey = (program.city?.en || program.city?.ar || program.city?.tr || 'other')
      .trim()
      .toLowerCase();
    if (!cityIndexMap.has(cityKey)) {
      cityIndexMap.set(cityKey, cityGroups.length);
      cityGroups.push({
        key: cityKey,
        name: program.city?.[lang] || program.city?.en || '',
        programs: []
      });
    }
    cityGroups[cityIndexMap.get(cityKey)].programs.push(program);
  }

  return (
    <>
      <header className={styles.innerHero}>
        <ResponsiveHeroImage
          desktopSrc={country.heroImageDesktop}
          mobileSrc={country.heroImageMobile}
          fallbackSrc={country.backgroundImage}
          desktopPosition={country.heroPositionDesktop || country.heroPosition}
          mobilePosition={country.heroPositionMobile || country.heroPosition}
        />
        <div className={styles.scrim} />
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/">{t.nav.home}</Link>
          <span>/</span>
          <Link to={`/destinations/${category.id}/`}>{category.name[lang]}</Link>
          <span>/</span>
          <span>{country.name[lang]}</span>
        </nav>
        <h1>{country.name[lang]}</h1>
      </header>

      <section className="section-container">
        {cityGroups.length > 0 ? (
          cityGroups.map((group) => (
            <div key={group.key} className={styles.cityBlock}>
              <div className={styles.cityHeader}>
                <h2>{group.name}</h2>
              </div>
              <div className={styles.programList}>
                {group.programs.map((program) => (
                  <Link
                    key={program.id}
                    to={`/destinations/${category.id}/${country.id}/${program.id}/`}
                    className={styles.programCard}
                  >
                    <div className={styles.programMedia}>
                      {(() => {
                        const webpSrcSet = getPosterWebpSrcSet(program.posterImage);
                        return (
                          <picture>
                            {webpSrcSet && (
                              <source
                                type="image/webp"
                                srcSet={webpSrcSet}
                                sizes="(max-width: 768px) calc(100vw - 36px), 340px"
                              />
                            )}
                            <img
                              className={styles.programImg}
                              src={program.posterImage}
                              alt={program.title[lang]}
                              width={1920}
                              height={1080}
                              loading="lazy"
                              decoding="async"
                            />
                          </picture>
                        );
                      })()}
                    </div>
                    <div className={styles.programBody}>
                      <div>
                        <h3 className={styles.programTitle}>{program.title[lang]}</h3>
                        <div className={styles.meta}>
                          <span>{program.duration[lang]}</span>
                          <span>{program.hotel[lang]}</span>
                          <span>{program.flight[lang]}</span>
                        </div>
                      </div>
                      <div className={styles.programFooter}>
                        <div className={styles.price}>{program.price[lang]}</div>
                        <span className={styles.cta}>{t.viewDetails}</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ))
        ) : (
          <div className={styles.emptyState}>
            <h2>{t.emptyTitle}</h2>
            <p>{t.emptySub}</p>
            <a
              className="btn-book"
              href={buildWhatsAppUrl(`${country.name[lang]} - ${t.bookBtn}`)}
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsAppIcon />
              <span>{t.bookBtn}</span>
            </a>
          </div>
        )}
      </section>
    </>
  );
}

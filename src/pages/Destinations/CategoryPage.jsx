import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import destinationsData from '../../data/destinations.json';
import countriesData from '../../data/countries.json';
import { useLanguage } from '../../i18n/LanguageContext';
import { useSeo } from '../../hooks/useSeo';
import { buildCategorySeo } from '../../utils/seo';
import { formatProgramCount, getPublishedProgramCount } from '../../utils/programs';
import NotFoundPage from '../NotFound/NotFoundPage';
import ResponsiveHeroImage from '../../components/common/ResponsiveHeroImage';
import styles from './CategoryPage.module.css';

export default function CategoryPage() {
  const { categoryId } = useParams();
  const { lang, t } = useLanguage();

  const category = destinationsData.find((c) => c.id === categoryId);
  const seo = useMemo(() => (category ? buildCategorySeo(category, t, lang) : null), [category, t, lang]);
  useSeo(seo);
  if (!category) return <NotFoundPage />;

  const countries = countriesData.filter((c) => c.category === category.id);

  return (
    <>
      <header className={styles.innerHero}>
        <ResponsiveHeroImage
          desktopSrc={category.heroImageDesktop}
          mobileSrc={category.heroImageMobile}
          fallbackSrc={category.image}
          desktopPosition={category.heroPositionDesktop || category.heroPosition}
          mobilePosition={category.heroPositionMobile || category.heroPosition}
        />
        <div className={styles.scrim} />
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/">{t.nav.home}</Link>
          <span>/</span>
          <span>{category.name[lang]}</span>
        </nav>
        <h1>{category.name[lang]}</h1>
      </header>

      <section className="section-container">
        <div className={styles.grid3}>
          {countries.map((country) => {
            const count = getPublishedProgramCount(country.id);
            const badge = formatProgramCount(count, lang);
            return (
              <Link
                key={country.id}
                to={`/destinations/${category.id}/${country.id}/`}
                className={styles.card}
              >
                <div className={styles.media}>
                  <img
                    src={country.coverImage}
                    alt={country.name[lang]}
                    width={1600}
                    height={1200}
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <div className={styles.body}>
                  <h2>{country.name[lang]}</h2>
                  <span className={`${styles.badge} ${badge.active ? styles.badgeActive : styles.badgeSoon}`}>
                    {badge.text}
                  </span>
                  <span className={styles.cta}>{t.viewDetails}</span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </>
  );
}

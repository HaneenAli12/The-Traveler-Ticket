import { Link, useParams } from 'react-router-dom';
import destinationsData from '../../data/destinations.json';
import countriesData from '../../data/countries.json';
import { useLanguage } from '../../i18n/LanguageContext';
import { formatProgramCount, getPublishedProgramCount } from '../../utils/programs';
import NotFoundPage from '../NotFound/NotFoundPage';
import styles from './CategoryPage.module.css';

export default function CategoryPage() {
  const { categoryId } = useParams();
  const { lang, t } = useLanguage();

  const category = destinationsData.find((c) => c.id === categoryId);
  if (!category) return <NotFoundPage />;

  const countries = countriesData.filter((c) => c.category === category.id);

  return (
    <>
      <header className={styles.innerHero} style={{ backgroundImage: `url('${category.image}')` }}>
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
                to={`/destinations/${category.id}/${country.id}`}
                className={styles.card}
              >
                <div className={styles.media}>
                  <img src={country.coverImage} alt={country.name[lang]} loading="lazy" />
                </div>
                <div className={styles.body}>
                  <h3>{country.name[lang]}</h3>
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

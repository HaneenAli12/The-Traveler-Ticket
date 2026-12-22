import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import destinationsData from '../../data/destinations.json';
import { useLanguage } from '../../i18n/LanguageContext';
import { useSeo } from '../../hooks/useSeo';
import { buildHomeSeo } from '../../utils/seo';
import styles from './HomePage.module.css';

export default function HomePage() {
  const { lang, t } = useLanguage();
  const seo = useMemo(() => buildHomeSeo(t, lang), [t, lang]);
  useSeo(seo);

  return (
    <>
      <header className={styles.hero}>
        <img
          className={styles.heroBg}
          src="/assets/hero/home-hero.webp"
          alt="The Traveler Ticket"
          width={1920}
          height={900}
          loading="eager"
          fetchPriority="high"
          decoding="async"
        />
        <div className={styles.heroScrim} />
        <div className={styles.heroContent}>
          {lang === 'ar' && <div className={styles.heroBrandPlain}>The Traveler Ticket</div>}
          <h1 className={`${styles.heroSloganMain} ${lang !== 'ar' ? styles.heroSloganBrandLine : ''}`}>
            {t.heroHeading}
          </h1>
          {t.heroScript && <div className={styles.heroSloganAccent}>{t.heroScript}</div>}
        </div>
      </header>

      <section className="section-container" id="destinations">
        <h2 className="section-title">
          {t.destTitle}
          <span className="section-title-accent" />
        </h2>
        <div className={styles.grid4}>
          {destinationsData.map((cat) => (
            <Link key={cat.id} to={`/destinations/${cat.id}/`} className={styles.destCard}>
              <div className={styles.destMedia}>
                <img
                  src={cat.image}
                  alt={cat.name[lang]}
                  width={1600}
                  height={1200}
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className={styles.destBody}>
                <h3>{cat.name[lang]}</h3>
                <p className={styles.destPreview}>{cat.preview[lang]}</p>
                <span className={styles.destCta}>{t.viewMore}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className={styles.servicesBand} id="services">
        <div className={styles.servicesInner}>
          <h2 className={styles.servicesTitle}>
            {t.servicesTitle}
            <span className="section-title-accent" />
          </h2>
          <div className={styles.servicesStack}>
            {t.services.map((srv, idx) => (
              <div key={idx} className={styles.serviceRow}>
                <h3>{srv.title}</h3>
                <p>{srv.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-container" id="about">
        <div className={styles.aboutGrid}>
          <div>
            <h2 className="section-title">
              {t.aboutTitle}
              <span className="section-title-accent" />
            </h2>
            <p className={styles.aboutText}>{t.aboutText}</p>
          </div>
          <picture>
            <source
              type="image/webp"
              srcSet="/assets/about/about-us-800.webp 800w, /assets/about/about-us-1200.webp 1200w"
              sizes="(max-width: 768px) calc(100vw - 36px), 576px"
            />
            <img
              className={styles.aboutImg}
              src="/assets/about/about-us.jpg"
              alt={t.aboutTitle}
              width={2336}
              height={1752}
              loading="lazy"
              decoding="async"
            />
          </picture>
        </div>
      </section>
    </>
  );
}

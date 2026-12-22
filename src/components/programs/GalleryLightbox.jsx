import { useEffect, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import styles from './GalleryLightbox.module.css';

export default function GalleryLightbox({ images = [] }) {
  const { lang, t } = useLanguage();
  const [active, setActive] = useState(null);

  useEffect(() => {
    if (!active) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setActive(null);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [active]);

  const slots = Array.isArray(images) ? images.slice(0, 3) : [];

  return (
    <>
      <div className={styles.grid}>
        {slots.map((item, idx) => {
          const title = item.title?.[lang] || item.title?.en || '';
          return (
            <button
              key={`${item.src}-${idx}`}
              type="button"
              className={styles.thumbBtn}
              onClick={() => setActive({ src: item.src, title })}
            >
              <img
                className={styles.thumbImg}
                src={item.src}
                alt={title}
                width={400}
                height={300}
                loading="lazy"
                decoding="async"
              />
              {title && <div className={styles.thumbTitle}>{title}</div>}
            </button>
          );
        })}
      </div>

      {active && (
        <div className={styles.lightbox} role="dialog" aria-modal="true" onClick={() => setActive(null)}>
          <button
            type="button"
            className={styles.closeBtn}
            aria-label={t.closeLabel}
            onClick={() => setActive(null)}
          >
            <svg
              className={styles.closeIcon}
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.8"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <line x1="6" y1="6" x2="18" y2="18" />
              <line x1="18" y1="6" x2="6" y2="18" />
            </svg>
          </button>
          <img
            className={styles.lightboxImg}
            src={active.src}
            alt={active.title}
            onClick={(e) => e.stopPropagation()}
          />
          {active.title && <div className={styles.lightboxCaption}>{active.title}</div>}
        </div>
      )}
    </>
  );
}

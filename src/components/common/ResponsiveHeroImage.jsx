import styles from './ResponsiveHeroImage.module.css';

/**
 * Reusable inner-hero background image layer with backward-compatible desktop/mobile sources.
 * Keeps existing compact .innerHero dimensions intact while supporting future
 * 1920x800 (2.4:1) desktop and 1080x1350 (4:5) mobile hero assets plus focal points.
 */
export default function ResponsiveHeroImage({
  desktopSrc,
  mobileSrc,
  fallbackSrc,
  desktopPosition,
  mobilePosition
}) {
  const resolvedDesktop = desktopSrc || fallbackSrc;
  if (!resolvedDesktop) return null;

  const posDesktop = desktopPosition || 'center center';
  const posMobile = mobilePosition || posDesktop;

  return (
    <picture className={styles.picture} aria-hidden="true">
      {mobileSrc && (
        <source
          media="(max-width: 768px)"
          srcSet={mobileSrc}
          width={1080}
          height={1350}
        />
      )}
      <img
        className={styles.img}
        src={resolvedDesktop}
        alt=""
        width={1920}
        height={800}
        loading="eager"
        fetchPriority="high"
        decoding="async"
        style={{
          '--hero-pos-desktop': posDesktop,
          '--hero-pos-mobile': posMobile
        }}
      />
    </picture>
  );
}

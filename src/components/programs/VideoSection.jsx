import { useLanguage } from '../../i18n/LanguageContext';
import { isSafeExternalUrl } from '../../utils/whatsapp';
import { PlayIcon } from '../common/Icons';
import styles from './VideoSection.module.css';

export default function VideoSection({ videos = [] }) {
  const { lang, t } = useLanguage();
  const validVideos = Array.isArray(videos)
    ? videos.filter((v) => v && isSafeExternalUrl(v.url))
    : [];

  if (validVideos.length === 0) {
    return (
      <div className={styles.grid}>
        <div className={styles.card}>
          <div className={styles.playBtn}>
            <PlayIcon />
          </div>
          <p className={styles.placeholderText}>{t.videoSoon}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`${styles.grid} ${validVideos.length > 1 ? styles.gridMulti : ''}`}>
      {validVideos.map((video, idx) => {
        const title = video.title?.[lang] || video.title?.en || video.platform || t.videoTitle;
        return (
          <a
            key={`${video.url}-${idx}`}
            className={styles.card}
            href={video.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={title}
          >
            {video.thumbnail ? (
              <img className={styles.thumb} src={video.thumbnail} alt={title} loading="lazy" />
            ) : (
              <div className={styles.missingThumb}>{t.missingThumb}</div>
            )}
            <div className={styles.scrim} />
            {video.platform && <span className={styles.platformBadge}>{video.platform} ↗</span>}
            <div className={styles.playBtn}>
              <PlayIcon />
            </div>
            <div className={styles.captionBar}>{title}</div>
          </a>
        );
      })}
    </div>
  );
}

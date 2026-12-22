import { useLanguage } from '../../i18n/LanguageContext';
import styles from './RouteFallback.module.css';

export default function RouteFallback() {
  const { lang } = useLanguage();
  const label = lang === 'ar' ? 'جاري التحميل...' : lang === 'tr' ? 'Yükleniyor...' : 'Loading...';

  return (
    <div className={styles.wrap} role="status" aria-live="polite">
      <div className={styles.bar} aria-hidden="true" />
      <span className={styles.label}>{label}</span>
    </div>
  );
}

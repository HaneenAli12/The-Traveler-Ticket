import { Link } from 'react-router-dom';
import { useLanguage } from '../../i18n/LanguageContext';

export default function NotFoundPage() {
  const { t } = useLanguage();

  return (
    <section className="section-container" style={{ textAlign: 'center', minHeight: '55vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '16px' }}>
      <h1 className="section-title">{t.notFoundTitle}</h1>
      <p style={{ color: '#475247', fontSize: '16px' }}>{t.notFoundSub}</p>
      <Link className="btn-book" to="/">
        {t.backHome}
      </Link>
    </section>
  );
}

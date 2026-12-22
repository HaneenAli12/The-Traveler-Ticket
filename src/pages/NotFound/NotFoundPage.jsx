import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../i18n/LanguageContext';
import { useSeo } from '../../hooks/useSeo';
import { buildNotFoundSeo } from '../../utils/seo';

export default function NotFoundPage() {
  const { lang, t } = useLanguage();
  const seo = useMemo(() => buildNotFoundSeo(t, lang), [t, lang]);
  useSeo(seo);

  return (
    <section className="section-container" style={{ textAlign: 'center', minHeight: '100svh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '16px' }}>
      <h1 className="section-title">{t.notFoundTitle}</h1>
      <p style={{ color: '#475247', fontSize: '16px' }}>{t.notFoundSub}</p>
      <Link className="btn-book" to="/">
        {t.backHome}
      </Link>
    </section>
  );
}

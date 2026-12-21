import { useLanguage } from '../../i18n/LanguageContext';
import { buildWhatsAppUrl } from '../../utils/whatsapp';
import { WhatsAppIcon } from './Icons';

export default function WhatsAppFloat() {
  const { t } = useLanguage();

  return (
    <a
      href={buildWhatsAppUrl(t.slogan)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="WhatsApp +201024940180"
      style={{
        position: 'fixed',
        bottom: '24px',
        insetInlineEnd: '24px',
        zIndex: 1100,
        width: '58px',
        height: '58px',
        borderRadius: '50%',
        background: '#25D366',
        color: '#FFFFFF',
        border: '3px solid #FFFFFF',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 10px 28px rgba(0, 0, 0, 0.28)',
        transition: 'transform 200ms cubic-bezier(0.22, 1, 0.36, 1)'
      }}
    >
      <WhatsAppIcon size={30} />
    </a>
  );
}

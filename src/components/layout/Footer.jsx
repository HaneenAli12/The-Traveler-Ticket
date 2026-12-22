import { useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import destinationsData from '../../data/destinations.json';
import { useLanguage } from '../../i18n/LanguageContext';
import { FacebookIcon, InstagramIcon, MailIcon, TikTokIcon, YouTubeIcon } from '../common/Icons';
import styles from './Footer.module.css';

export default function Footer() {
  const { lang, t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const scrollTimerRef = useRef(null);

  useEffect(() => () => {
    if (scrollTimerRef.current) window.clearTimeout(scrollTimerRef.current);
  }, []);

  const handleServicesClick = (e) => {
    e.preventDefault();
    if (location.pathname !== '/') {
      navigate('/');
      if (scrollTimerRef.current) window.clearTimeout(scrollTimerRef.current);
      scrollTimerRef.current = window.setTimeout(() => {
        document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    } else {
      document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Exactly four services under the single Services heading, in approved order
  const footerServices = [
    t.services[0],
    t.services[2],
    t.services[1],
    t.services[3]
  ].filter(Boolean);

  return (
    <footer className={styles.footer} id="contact">
      <div className={styles.grid}>
        <div>
          <img
            className={styles.logo}
            src="/assets/brand/logo-white-footer.webp"
            alt="The Traveler Ticket"
            width={480}
            height={150}
            loading="lazy"
            decoding="async"
          />
          <div className={styles.slogan}>{t.slogan}</div>
        </div>

        <div>
          <h2 className={styles.heading}>{t.destTitle}</h2>
          <div className={styles.linkList}>
            {destinationsData.map((cat) => (
              <Link key={cat.id} to={`/destinations/${cat.id}/`}>
                {cat.name[lang]}
              </Link>
            ))}
          </div>
        </div>

        <div data-testid="footer-services">
          <h2 className={styles.heading}>{t.servicesTitle}</h2>
          <div className={styles.linkList}>
            {footerServices.map((srv, idx) => (
              <a key={idx} href="/#services" onClick={handleServicesClick}>
                {srv.title}
              </a>
            ))}
          </div>
        </div>

        <div>
          <h2 className={styles.heading}>{t.contactTitle}</h2>
          <div className={styles.emailList}>
            <a className={styles.emailItem} href="mailto:booking@thetravelerticket.com">
              <MailIcon />
              <span className={styles.emailAddr}>booking@thetravelerticket.com</span>
            </a>
            <a className={styles.emailItem} href="mailto:info@thetravelerticket.com">
              <MailIcon />
              <span className={styles.emailAddr}>info@thetravelerticket.com</span>
            </a>
          </div>

          <h3 className={styles.heading} style={{ fontSize: '14px' }}>{t.followUs}</h3>
          <div className={styles.socialRow}>
            <a
              className={styles.socialLink}
              href="https://www.facebook.com/share/1JAvbMjVvu/?mibextid=wwXIfr"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
            >
              <FacebookIcon />
            </a>
            <a
              className={styles.socialLink}
              href="https://www.instagram.com/thetravelerticket?avpt=MWU5NWUyazQwcXE4ZA%3D%3D&utm_source=qr"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
            >
              <InstagramIcon />
            </a>
            <a
              className={styles.socialLink}
              href="https://www.tiktok.com/@the.travelerticket"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="The Traveler Ticket on TikTok"
            >
              <TikTokIcon />
            </a>
            <a
              className={styles.socialLink}
              href="https://youtube.com/@thetravelerticket?si=P4YPcwFSB9phlxuW"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="The Traveler Ticket on YouTube"
            >
              <YouTubeIcon />
            </a>
          </div>
        </div>
      </div>

      <div className={styles.copyright}>© 2026 The Traveler Ticket</div>
    </footer>
  );
}

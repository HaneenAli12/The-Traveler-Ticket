import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useLanguage } from '../../i18n/LanguageContext';
import styles from './Navbar.module.css';

const LANG_OPTIONS = [
  { code: 'ar', label: 'العربية', short: 'AR' },
  { code: 'en', label: 'English', short: 'EN' },
  { code: 'tr', label: 'Türkçe', short: 'TR' }
];

export default function Navbar() {
  const { lang, setLang, t } = useLanguage();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const langRef = useRef(null);
  const scrollTimerRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  const onDarkHero = location.pathname === '/' && !scrolled;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [location.pathname]);

  useEffect(() => () => {
    if (scrollTimerRef.current) window.clearTimeout(scrollTimerRef.current);
  }, []);

  const navItems = [
    { key: 'home', label: t.nav.home, to: '/' },
    { key: 'destinations', label: t.nav.destinations, to: '/#destinations' },
    { key: 'services', label: t.nav.services, to: '/#services' },
    { key: 'about', label: t.nav.about, to: '/#about' },
    { key: 'contact', label: t.nav.contact, to: '/#contact' }
  ];

  // Close language dropdown on outside click
  useEffect(() => {
    function handleOutside(e) {
      if (langRef.current && !langRef.current.contains(e.target)) {
        setLangOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  // Close drawer & dropdown on Escape key
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        setDrawerOpen(false);
        setLangOpen(false);
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Lock body scroll only while mobile drawer is open (avoids overriding other overlays like LogoIntro)
  useEffect(() => {
    if (!drawerOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [drawerOpen]);

  const handleNavClick = (e, to) => {
    setDrawerOpen(false);
    if (to.startsWith('/#')) {
      e.preventDefault();
      const id = to.slice(2);
      if (location.pathname !== '/') {
        navigate('/');
        if (scrollTimerRef.current) window.clearTimeout(scrollTimerRef.current);
        scrollTimerRef.current = window.setTimeout(() => {
          document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
        }, 120);
      } else {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <>
      <nav className={`${styles.navbar} ${onDarkHero ? styles.navbarOnHero : ''}`} aria-label="Primary Navigation">
        <Link className={styles.logoWrap} to="/" onClick={() => setDrawerOpen(false)}>
          <img
            className={styles.logoImg}
            src={onDarkHero ? '/assets/brand/logo-white-footer.webp' : '/assets/brand/logo-color-nav.webp'}
            alt="The Traveler Ticket"
            width={480}
            height={150}
            decoding="async"
          />
        </Link>

        <ul className={styles.navLinks}>
          {navItems.map((item) => {
            const isActive =
              (item.key === 'home' && location.pathname === '/') ||
              (item.key === 'destinations' && location.pathname.startsWith('/destinations'));
            return (
              <li key={item.key}>
                <Link
                  to={item.to}
                  className={`${styles.navLink} ${isActive ? styles.navLinkActive : ''}`}
                  onClick={(e) => handleNavClick(e, item.to)}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className={styles.navActions}>
          <div className={styles.langWrapper} ref={langRef}>
            <button
              type="button"
              className={styles.langTrigger}
              aria-haspopup="listbox"
              aria-expanded={langOpen}
              onClick={() => setLangOpen((prev) => !prev)}
            >
              <span>{lang.toUpperCase()}</span>
              <span aria-hidden="true">▾</span>
            </button>

            {langOpen && (
              <ul className={styles.langMenu} role="listbox" aria-label="Language selector">
                {LANG_OPTIONS.map((opt) => (
                  <li key={opt.code} role="option" aria-selected={lang === opt.code}>
                    <button
                      type="button"
                      className={`${styles.langOption} ${lang === opt.code ? styles.langOptionActive : ''}`}
                      onClick={() => {
                        setLang(opt.code);
                        setLangOpen(false);
                      }}
                    >
                      <span>{opt.label}</span>
                      <span>{opt.short}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <button
            type="button"
            className={styles.hamburger}
            aria-label={t.menuLabel}
            aria-expanded={drawerOpen}
            onClick={() => setDrawerOpen(true)}
          >
            ☰
          </button>
        </div>
      </nav>

      {/* Mobile Side Navigation Drawer */}
      <div
        className={`${styles.drawerOverlay} ${drawerOpen ? styles.drawerOverlayOpen : ''}`}
        onClick={() => setDrawerOpen(false)}
        aria-hidden={!drawerOpen}
      />
      <aside
        className={`${styles.drawer} ${drawerOpen ? styles.drawerOpen : ''}`}
        aria-label="Mobile Navigation"
        aria-hidden={!drawerOpen}
      >
        <div className={styles.drawerHeader}>
          <img
            className={styles.drawerLogo}
            src="/assets/brand/logo-color-nav.webp"
            alt="The Traveler Ticket"
            width={480}
            height={150}
            loading="lazy"
            decoding="async"
          />
          <button
            type="button"
            className={styles.drawerClose}
            aria-label={t.closeLabel}
            onClick={() => setDrawerOpen(false)}
          >
            ×
          </button>
        </div>
        <ul className={styles.drawerList}>
          {navItems.map((item) => {
            const isActive =
              (item.key === 'home' && location.pathname === '/') ||
              (item.key === 'destinations' && location.pathname.startsWith('/destinations'));
            return (
              <li key={item.key}>
                <Link
                  to={item.to}
                  className={`${styles.drawerLink} ${isActive ? styles.drawerLinkActive : ''}`}
                  onClick={(e) => handleNavClick(e, item.to)}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </aside>
    </>
  );
}

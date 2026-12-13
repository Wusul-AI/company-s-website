import { useSite } from '../App.jsx';
import { Reveal } from './ui.jsx';

export default function Footer() {
  const { t, go, toggleLang, lenis } = useSite();
  const nav = (r) => (e) => { e.preventDefault(); go(r); };
  const top = (e) => {
    e.preventDefault();
    if (lenis.current) lenis.current.scrollTo(0, { duration: 1.6 }); else scrollTo({ top: 0, behavior: 'smooth' });
  };
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="foot-top">
          <div>
            <p className="display h-s" style={{ maxWidth: '18em' }}>{t.footer.tagline}</p>
            <p className="note" style={{ marginTop: 16 }}>{t.footer.city}</p>
          </div>
          <ul>
            {['services', 'solutions', 'approach'].map((r) => <li key={r}><a href={'#' + r} onClick={nav(r)}>{t.nav[r]}</a></li>)}
          </ul>
          <ul>
            {['about', 'contact'].map((r) => <li key={r}><a href={'#' + r} onClick={nav(r)}>{t.nav[r]}</a></li>)}
            <li><a href="#" onClick={(e) => { e.preventDefault(); toggleLang(); }} lang={t.dir === 'rtl' ? 'en' : 'ar'}>{t.nav.lang}</a></li>
            <li><a href="#" onClick={top}>{t.footer.top}</a></li>
          </ul>
        </div>
        <Reveal className="foot-word" y={60} aria-hidden="true">
          <span>wusul</span><span style={{ fontFamily: "'IBM Plex Sans Arabic', sans-serif" }}>وصول</span>
        </Reveal>
        <div className="foot-bot">
          <span>{t.legal}</span>
          <span>© {new Date().getFullYear()} · {t.footer.rights}</span>
        </div>
      </div>
    </footer>
  );
}

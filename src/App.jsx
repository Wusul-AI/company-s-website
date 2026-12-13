import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'motion/react';
import Lenis from 'lenis';
import { STRINGS, ROUTES } from './i18n.js';
import Nav from './components/Nav.jsx';
import Footer from './components/Footer.jsx';
import Cursor from './components/Cursor.jsx';
import Home from './pages/Home.jsx';
import Services from './pages/Services.jsx';
import Solutions from './pages/Solutions.jsx';
import Approach from './pages/Approach.jsx';
import About from './pages/About.jsx';
import Contact from './pages/Contact.jsx';

export const EASE = [0.22, 1, 0.36, 1];
const Ctx = createContext(null);
export const useSite = () => useContext(Ctx);

const PAGES = { '': Home, services: Services, solutions: Solutions, approach: Approach, about: About, contact: Contact };
const TITLES = { en: 'Wusul | Secure AI systems, Doha', ar: 'وصول | أنظمة ذكاء اصطناعي آمنة، الدوحة' };

const readHash = () => {
  const h = location.hash.replace('#', '');
  return ROUTES.includes(h) ? h : '';
};
const readLang = () => {
  try { return localStorage.getItem('wusul-lang') === 'ar' ? 'ar' : 'en'; } catch { return 'en'; }
};

export default function App() {
  const [route, setRoute] = useState(readHash);
  const [lang, setLang] = useState(readLang);
  const [svcTab, setSvcTab] = useState('agents');
  const [sector, setSector] = useState(null);
  const lenisRef = useRef(null);
  const reduce = useReducedMotion();
  const t = STRINGS[lang];

  // Smooth scrolling (off for reduced motion).
  useEffect(() => {
    if (reduce) return;
    const lenis = new Lenis({ duration: 1.15, easing: (x) => 1 - Math.pow(1 - x, 4), touchMultiplier: 1.4 });
    lenisRef.current = lenis;
    let id;
    const raf = (time) => { lenis.raf(time); id = requestAnimationFrame(raf); };
    id = requestAnimationFrame(raf);
    return () => { cancelAnimationFrame(id); lenis.destroy(); lenisRef.current = null; };
  }, [reduce]);

  useEffect(() => {
    const onHash = () => setRoute(readHash());
    addEventListener('hashchange', onHash);
    return () => removeEventListener('hashchange', onHash);
  }, []);

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = t.dir;
    document.title = (route ? t.nav[route] + ' | ' : '') + TITLES[lang];
    try { localStorage.setItem('wusul-lang', lang); } catch {}
  }, [lang, route, t]);

  const go = (r) => {
    if (r === route) { scrollTop(false); return; }
    location.hash = r ? r : '';
    if (!r) history.replaceState(null, '', location.pathname + location.search);
    setRoute(r);
  };
  const scrollTop = (instant = true) => {
    if (lenisRef.current) lenisRef.current.scrollTo(0, { immediate: instant });
    else scrollTo({ top: 0, behavior: instant ? 'instant' : 'smooth' });
  };
  const scrollToEl = (el) => {
    if (!el) return;
    if (lenisRef.current) lenisRef.current.scrollTo(el, { offset: -80 });
    else el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  };
  const toggleLang = () => setLang((l) => (l === 'en' ? 'ar' : 'en'));

  const Page = PAGES[route];
  const site = { t, lang, route, go, toggleLang, svcTab, setSvcTab, sector, setSector, scrollToEl, lenis: lenisRef };

  return (
    <Ctx.Provider value={site}>
      <MotionConfig reducedMotion="user" transition={{ ease: EASE, duration: 0.9 }}>
        <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus(); }}>{t.nav.skip}</a>
        <Nav />
        <Cursor />
        <AnimatePresence mode="wait" onExitComplete={() => scrollTop(true)}>
          <motion.main
            id="main"
            tabIndex={-1}
            key={route + lang}
            style={{ outline: 'none' }}
            initial={{ opacity: 0, y: reduce ? 0 : 40, filter: reduce ? 'none' : 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.9, ease: EASE }, transitionEnd: { filter: 'none' } }}
            exit={{ opacity: 0, y: reduce ? 0 : -24, scale: reduce ? 1 : 0.985, transition: { duration: 0.45, ease: [0.65, 0, 0.35, 1] } }}
          >
            <Page />
            <Footer />
          </motion.main>
        </AnimatePresence>
      </MotionConfig>
    </Ctx.Provider>
  );
}

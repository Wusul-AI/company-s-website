import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react';
import { EASE, useSite } from '../App.jsx';
import { Arrow, Btn, Chevron, Mark } from './ui.jsx';

const LINKS = ['services', 'solutions', 'approach', 'about'];

export default function Nav() {
  const { t, route, go, toggleLang, setSvcTab } = useSite();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [hover, setHover] = useState(null);
  const [dd, setDd] = useState(false);
  const [open, setOpen] = useState(false);
  const ddTimer = useRef();
  const { scrollY } = useScroll();

  // Hide once the visitor scrolls down; show again only after a deliberate scroll up
  // (60px accumulated) or when the pointer moves to the top edge / over the header.
  const acc = useRef(0);
  const hovering = useRef(false);
  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    const d = y - prev;
    setScrolled(y > 24);
    if (y < 120) { acc.current = 0; setHidden(false); return; }
    if (dd || open || hovering.current) return;
    acc.current = Math.sign(d) === Math.sign(acc.current) ? acc.current + d : d;
    if (acc.current > 8) setHidden(true);
    else if (acc.current < -60) setHidden(false);
  });
  const reveal = () => { hovering.current = true; setHidden(false); };
  const leave = () => { hovering.current = false; acc.current = 0; };

  useEffect(() => { setOpen(false); setDd(false); }, [route]);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    const onKey = (e) => { if (e.key === 'Escape') { setOpen(false); setDd(false); } };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [open]);

  const link = (r) => (e) => { e.preventDefault(); go(r); };
  const openDd = () => { clearTimeout(ddTimer.current); setDd(true); };
  const closeDd = () => { ddTimer.current = setTimeout(() => setDd(false), 160); };
  const active = hover ?? route;

  return (
    <>
      <div className="nav-hot" onMouseEnter={reveal} aria-hidden="true" />
      <header className={`nav${scrolled || open ? ' scrolled' : ''}${hidden ? ' hidden' : ''}`} onMouseEnter={reveal} onMouseLeave={leave} onFocusCapture={reveal} onBlurCapture={leave}>
        <div className="wrap nav-in">
          <a href="#" className="brand" onClick={link('')} aria-label="Wusul, home">
            <Mark />
            <span>{t.dir === 'rtl' ? 'وصول' : 'wusul'}</span>
          </a>

          <nav aria-label="Main">
            <ul className="nav-links" onMouseLeave={() => setHover(null)}>
              {LINKS.map((r) => (
                <li key={r} className={r === 'services' ? `dd${dd ? ' open' : ''}` : undefined}
                  onMouseEnter={r === 'services' ? openDd : undefined} onMouseLeave={r === 'services' ? closeDd : undefined}>
                  <a href={'#' + r} className={`nav-link${route === r ? ' active' : ''}`} onClick={link(r)}
                    onMouseEnter={() => setHover(r)} onFocus={() => setHover(r)} onBlur={() => setHover(null)}
                    aria-current={route === r ? 'page' : undefined}
                    {...(r === 'services' ? { 'aria-haspopup': 'true', 'aria-expanded': dd,
                      onKeyDown: (e) => { if (e.key === 'ArrowDown') { e.preventDefault(); setDd(true); } } } : {})}>
                    {active === r && <motion.span layoutId="navpill" className="nav-pill" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
                    {t.nav[r]}{r === 'services' && <Chevron />}
                  </a>
                  {r === 'services' && (
                    <AnimatePresence>
                      {dd && (
                        <motion.div className="dd-panel" role="menu"
                          initial={{ opacity: 0, y: -8, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -6, scale: 0.98, transition: { duration: 0.2 } }}
                          transition={{ duration: 0.45, ease: EASE }}>
                          {t.services.map((s, i) => (
                            <motion.a key={s.id} href="#services" role="menuitem" className="dd-item"
                              initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.04 * i + 0.05, duration: 0.5, ease: EASE }}
                              onClick={(e) => { e.preventDefault(); setSvcTab(s.id); setDd(false); go('services'); }}>
                              <b>{s.name}</b><span>{s.short}</span>
                            </motion.a>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          <div className="nav-right">
            <button className="lang" onClick={toggleLang} lang={t.dir === 'rtl' ? 'en' : 'ar'} aria-label={t.nav.lang}>{t.nav.langShort}</button>
            <Btn to="contact">{t.nav.cta}</Btn>
            <button className={`burger${open ? ' x' : ''}`} aria-label={open ? t.nav.close : t.nav.menu} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
              <i /><i />
            </button>
          </div>
        </div>
      </header>

      {createPortal(
        <AnimatePresence>
          {open && (
            <motion.div className="mobile" role="dialog" aria-modal="true" aria-label={t.nav.menu}
              initial={{ clipPath: 'inset(0 0 100% 0)' }} animate={{ clipPath: 'inset(0 0 0% 0)' }}
              exit={{ clipPath: 'inset(0 0 100% 0)', transition: { duration: 0.6, ease: [0.65, 0, 0.35, 1], delay: 0.1 } }}
              transition={{ duration: 0.8, ease: [0.65, 0, 0.35, 1] }}>
              <ul>
                {['', ...LINKS, 'contact'].map((r, i) => (
                  <li key={r || 'home'}>
                    <motion.a href={'#' + r} className={route === r ? 'active' : ''} onClick={link(r)}
                      initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%', transition: { duration: 0.35 } }}
                      transition={{ delay: 0.25 + i * 0.06, duration: 0.9, ease: EASE }}>
                      {t.nav[r]}<Arrow size={20} />
                    </motion.a>
                  </li>
                ))}
              </ul>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.7 } }} exit={{ opacity: 0 }}
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
                <button className="lang" onClick={toggleLang} lang={t.dir === 'rtl' ? 'en' : 'ar'}>{t.nav.lang}</button>
                <Btn to="contact">{t.nav.cta}</Btn>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </>
  );
}

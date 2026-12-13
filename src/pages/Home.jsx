import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring, useTransform, useMotionValue, useReducedMotion } from 'motion/react';
import { EASE, useSite } from '../App.jsx';
import { Arrow, Btn, Mark, Reveal, ScrollWords, SplitTitle } from '../components/ui.jsx';
import ServiceTabs from '../components/ServiceTabs.jsx';

export function useMedia(q) {
  const [m, setM] = useState(() => matchMedia(q).matches);
  useEffect(() => {
    const mq = matchMedia(q);
    const on = () => setM(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [q]);
  return m;
}

function Hero() {
  const { t, go, scrollToEl } = useSite();
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const markY = useTransform(scrollYProgress, [0, 1], [0, 160]);
  const markScale = useTransform(scrollYProgress, [0, 1], [1, 0.86]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, -80]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const mx = useMotionValue(0.7), my = useMotionValue(0.4);
  const gx = useSpring(useTransform(mx, (v) => `${v * 100 - 35}vw`), { stiffness: 40, damping: 20 });
  const gy = useSpring(useTransform(my, (v) => `${v * 100 - 35}vh`), { stiffness: 40, damping: 20 });
  const onMove = (e) => { if (reduce) return; mx.set(e.clientX / innerWidth); my.set(e.clientY / innerHeight); };

  return (
    <section ref={ref} className="hero" onPointerMove={onMove}>
      <div className="glow-wrap" aria-hidden="true"><motion.div className="glow" style={{ left: gx, top: gy }} /></div>
      <div className="wrap hero-grid">
        <motion.div style={{ y: textY, opacity: fade }}>
          <Reveal className="eyebrow" y={12} delay={0.2}>{t.home.eyebrow}</Reveal>
          <SplitTitle lines={t.home.title} className="display h-xl" delay={0.3} />
          <Reveal delay={0.75}><p className="lead" style={{ marginTop: 32 }}>{t.home.lead}</p></Reveal>
          <Reveal delay={0.9} style={{ display: 'flex', flexWrap: 'wrap', gap: 14, marginTop: 40 }}>
            <Btn to="contact">{t.home.primary}</Btn>
            <Btn to="services" kind="ghost">{t.home.secondary}</Btn>
          </Reveal>
        </motion.div>
        <motion.div className="hero-mark" style={{ y: markY, scale: markScale }}>
          <motion.div animate={reduce ? undefined : { y: [0, -10, 0] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}>
            <Mark draw delay={0.2} />
          </motion.div>
        </motion.div>
      </div>
      <motion.button className="scroll-cue" style={{ opacity: fade }} onClick={() => scrollToEl(document.getElementById('statement'))}
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2 }}>
        <span>{t.home.scroll}</span><i />
      </motion.button>
    </section>
  );
}

function Story() {
  const { t } = useSite();
  const ref = useRef(null);
  const stacked = useMedia('(max-width: 860px)');
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const [step, setStep] = useState(0);
  useMotionValueEvent(scrollYProgress, 'change', (v) => setStep(Math.min(3, Math.floor(v * 4.2))));
  const s = stacked ? 3 : step;
  const c = t.home.chat;
  const bub = { initial: { opacity: 0, y: 14, scale: 0.96 }, animate: { opacity: 1, y: 0, scale: 1 }, exit: { opacity: 0, y: 6 }, transition: { duration: 0.5, ease: EASE } };

  return (
    <section ref={ref} className="story">
      <div className="story-sticky">
        <div className="wrap story-grid">
          <div>
            <SplitTitle as="h2" lines={[t.home.storyTitle]} className="display h-l" inView />
            <ol className="steps">
              {t.home.story.map((x, i) => (
                <motion.li key={i} aria-current={i === s ? 'step' : undefined}
                  animate={stacked ? { opacity: 1 } : { opacity: i === s ? 1 : 0, y: i === s ? 0 : i < s ? -24 : 24 }}
                  transition={{ duration: 0.7, ease: EASE }} style={{ pointerEvents: i === s ? 'auto' : 'none' }}>
                  <span className="step-n">{i + 1}</span>
                  <h3 className="h-s" style={{ fontWeight: 600, margin: '6px 0 8px' }}>{x.t}</h3>
                  <p className="muted">{x.d}</p>
                </motion.li>
              ))}
            </ol>
            <div className="step-bars" aria-hidden="true">
              {[0, 1, 2, 3].map((i) => <Bar key={i} progress={scrollYProgress} i={i} />)}
            </div>
            <p className="note" style={{ marginTop: 20 }}>{t.home.storyNote}</p>
          </div>
          <motion.div className="phone" initial={{ opacity: 0, y: 60, rotate: -2 }} whileInView={{ opacity: 1, y: 0, rotate: 0 }} viewport={{ once: true }} transition={{ duration: 1.2, ease: EASE }}>
            <div className="screen">
              <div className="chat-head">
                <div className="chat-av"><Mark /></div>
                <div><b>{c.title}</b><span>{c.status}</span></div>
              </div>
              <div className="chat-body" aria-live="polite">
                <AnimatePresence initial={false}>
                  {s >= 0 && <motion.div key="q" className="bub me" layout {...bub}>{c.q}</motion.div>}
                  {s === 1 && <motion.div key="tool" className="tool" layout {...bub}><i />{c.tool}</motion.div>}
                  {s >= 2 && <motion.div key="a" className="bub bot" layout {...bub}>{c.a}</motion.div>}
                  {s >= 3 && <motion.div key="q2" className="bub me" layout {...bub}>{c.q2}</motion.div>}
                  {s >= 3 && <motion.div key="h" className="hand" layout {...bub} transition={{ ...bub.transition, delay: 0.25 }}>
                    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="5" r="2.5" fill="none" stroke="currentColor" /><path d="M2.5 12.5c.8-2.3 2.5-3.5 4.5-3.5s3.7 1.2 4.5 3.5" fill="none" stroke="currentColor" /></svg>
                    {c.hand}</motion.div>}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
function Bar({ progress, i }) {
  const x = useTransform(progress, [i / 4, (i + 1) / 4], [0, 1]);
  return <span><motion.b style={{ scaleX: x }} /></span>;
}

function Security() {
  const { t } = useSite();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start 0.15'] });
  const scale = useTransform(scrollYProgress, [0, 1], [0.88, 1]);
  const radius = useTransform(scrollYProgress, [0, 1], [56, 24]);
  return (
    <section ref={ref} className="sec-outer">
      <motion.div className="sec-panel on-light" style={{ scale, borderRadius: radius }}>
        <div className="wrap pad">
          <Reveal className="eyebrow" y={12}>{t.approachPage.securityTitle}</Reveal>
          <SplitTitle as="h2" lines={[t.home.securityTitle]} className="display h-l" inView />
          <Reveal delay={0.15}><p className="lead" style={{ marginTop: 24 }}>{t.home.securityLead}</p></Reveal>
          <div className="principles">
            {t.home.principles.map((p, i) => (
              <Reveal key={i} delay={0.08 * i}><h3>{p.t}</h3><p>{p.d}</p></Reveal>
            ))}
          </div>
        </div>
      </motion.div>
    </section>
  );
}

export function SectorArt({ id }) {
  if (id === 'ecommerce') {
    const bars = [38, 62, 48, 80, 56, 92, 70];
    return (
      <svg className="sector-art" viewBox="0 0 600 640" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <circle cx="470" cy="150" r="190" fill="#FF6A3D" opacity=".07" />
        {bars.map((h, i) => (
          <motion.rect key={i} x={80 + i * 66} width="34" rx="17" fill={i === 5 ? '#FF6A3D' : '#262E4B'}
            initial={{ height: 0, y: 380 }} whileInView={{ height: h * 2.6, y: 380 - h * 2.6 }} viewport={{ once: true }}
            transition={{ delay: 0.1 * i, duration: 1.2, ease: EASE }} />
        ))}
        <line x1="60" y1="381" x2="560" y2="381" stroke="#262E4B" />
      </svg>
    );
  }
  return (
    <svg className="sector-art" viewBox="0 0 600 640" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <circle cx="140" cy="150" r="200" fill="#F4F5F8" opacity=".03" />
      {[0, 1, 2].map((k) => (
        <motion.g key={k} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1 - k * 0.3, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.15 * k, duration: 1.1, ease: EASE }}>
          <rect x={210 - k * 34} y={70 + k * 26} width="230" height="300" rx="14" fill={k === 0 ? '#1A2350' : '#141C40'} stroke="#262E4B" />
          {[0, 1, 2, 3, 4, 5, 6].map((j) => <rect key={j} x={240 - k * 34} y={110 + k * 26 + j * 30} width={[170, 140, 160, 120, 150, 100, 130][j]} height="5" rx="2.5" fill="#9AA0B8" opacity=".35" />)}
        </motion.g>
      ))}
      <motion.circle cx="410" cy="340" r="34" fill="none" stroke="#FF6A3D" strokeWidth="1.5" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ delay: 0.6, duration: 1.4, ease: EASE }} />
      <circle cx="410" cy="340" r="5" fill="#FF6A3D" />
    </svg>
  );
}

function Sectors() {
  const { t, go, setSector } = useSite();
  return (
    <section className="pad">
      <div className="wrap">
        <SplitTitle as="h2" lines={[t.home.sectorsTitle]} className="display h-l" inView />
        <div className="sectors">
          {t.home.sectors.map((s, i) => (
            <Reveal key={s.id} delay={i * 0.12} y={60}>
              <a href="#solutions" className="sector" onClick={(e) => { e.preventDefault(); setSector(s.id); go('solutions'); }}>
                <SectorArt id={s.id} />
                <div className="sector-copy">
                  <h3>{s.t}</h3>
                  <p>{s.d}</p>
                  <span className="more"><i><Arrow /></i>{t.nav.solutions}</span>
                </div>
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Process() {
  const { t } = useSite();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'start 0.35'] });
  return (
    <section className="pad" style={{ paddingTop: 0 }}>
      <div className="wrap">
        <SplitTitle as="h2" lines={[t.home.processTitle]} className="display h-l" inView />
        <div className="proc" ref={ref}>
          <div className="proc-line" aria-hidden="true"><motion.b style={{ scaleX: scrollYProgress }} /></div>
          {t.home.process.map((p, i) => (
            <Reveal key={i} className="proc-step" delay={0.1 * i}>
              <h3>{p.t}</h3><p>{p.d}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Closing() {
  const { t } = useSite();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [120, -120]);
  return (
    <section ref={ref} className="pad closing">
      <motion.div aria-hidden="true" style={{ y, position: 'absolute', width: 'min(50vw,420px)', opacity: 0.06, top: '10%' }}><Mark /></motion.div>
      <div className="wrap" style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 40 }}>
        <SplitTitle as="h2" lines={[t.home.closing]} className="display h-l" inView />
        <Reveal delay={0.2}><Btn to="contact">{t.home.primary}</Btn></Reveal>
      </div>
    </section>
  );
}

export default function Home() {
  const { t } = useSite();
  return (
    <>
      <Hero />
      <section id="statement" className="pad wrap">
        <ScrollWords text={t.home.statement} className="statement" />
      </section>
      <Story />
      <section className="pad">
        <div className="wrap">
          <SplitTitle as="h2" lines={[t.home.capsTitle]} className="display h-l" inView />
          <div style={{ marginTop: 48 }}><ServiceTabs /></div>
        </div>
      </section>
      <Security />
      <Sectors />
      <Process />
      <Closing />
    </>
  );
}

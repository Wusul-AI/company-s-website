import { motion } from 'motion/react';
import { useSite } from '../App.jsx';
import { PageHead, Reveal, SplitTitle } from '../components/ui.jsx';
import { Closing } from './Home.jsx';

export default function Approach() {
  const { t } = useSite();
  const p = t.approachPage;
  return (
    <>
      <PageHead title={p.title} lead={p.lead} />
      <section className="wrap">
        {p.steps.map((s, i) => (
          <motion.article key={i} className="ap-step" initial="o" whileInView="i" viewport={{ once: true, margin: '-25% 0px' }}
            variants={{ o: {}, i: {} }} onViewportEnter={(e) => e?.target?.classList.add('in')}>
            <div className="ap-num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</div>
            <Reveal>
              <h2>{s.t}</h2>
              <p className="lead">{s.d}</p>
              <p className="ap-out">{s.o}</p>
            </Reveal>
          </motion.article>
        ))}
      </section>
      <section className="sec-outer" style={{ marginTop: 'clamp(72px,9vw,140px)' }}>
        <div className="sec-panel on-light" style={{ borderRadius: 32 }}>
          <div className="wrap pad">
            <SplitTitle as="h2" lines={[p.securityTitle]} className="display h-l" inView />
            <Reveal delay={0.1}><p className="lead" style={{ marginTop: 24 }}>{t.home.securityLead}</p></Reveal>
            <div className="principles">
              {t.home.principles.map((x, i) => <Reveal key={i} delay={0.08 * i}><h3>{x.t}</h3><p>{x.d}</p></Reveal>)}
            </div>
          </div>
        </div>
      </section>
      <Closing />
    </>
  );
}

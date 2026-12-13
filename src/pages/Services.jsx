import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { EASE, useSite } from '../App.jsx';
import { PageHead, Plus, Reveal, SplitTitle } from '../components/ui.jsx';
import ServiceTabs from '../components/ServiceTabs.jsx';
import { Closing } from './Home.jsx';

export function Accordion({ items }) {
  const [open, setOpen] = useState(0);
  return (
    <div className="acc">
      {items.map((it, i) => {
        const o = open === i;
        return (
          <div key={i} className={`acc-item${o ? ' open' : ''}`}>
            <h3 style={{ margin: 0 }}>
              <button className="acc-q" aria-expanded={o} aria-controls={'acc-' + i} id={'accq-' + i} onClick={() => setOpen(o ? -1 : i)}>
                <span>{it.q}</span><span className="acc-icon"><Plus /></span>
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {o && (
                <motion.div id={'acc-' + i} role="region" aria-labelledby={'accq-' + i} className="acc-a"
                  initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                  transition={{ height: { duration: 0.6, ease: EASE }, opacity: { duration: 0.4 } }}>
                  <p>{it.a}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

export default function Services() {
  const { t } = useSite();
  const p = t.servicesPage;
  return (
    <>
      <PageHead title={p.title} lead={p.lead} />
      <section className="wrap" style={{ paddingBottom: 'clamp(72px,9vw,140px)' }}>
        <ServiceTabs detailed />
      </section>
      <section className="wrap">
        {t.services.map((s, i) => (
          <Reveal key={s.id} className="svc" as="article">
            <div><span className="step-n">{i + 1}</span><h2 style={{ marginTop: 10 }}>{s.name}</h2></div>
            <dl>
              <div><dt>{p.what}</dt><dd className="lead" style={{ color: 'var(--pearl)' }}>{s.body}</dd></div>
              <div><dt>{p.uses}</dt><dd><ul className="uses" style={{ margin: 0 }}>{s.uses.map((u) => <li key={u}>{u}</li>)}</ul></dd></div>
              <div><dt>{p.need}</dt><dd className="muted">{s.need}</dd></div>
            </dl>
          </Reveal>
        ))}
      </section>
      <section className="wrap pad">
        <SplitTitle as="h2" lines={[p.faqTitle]} className="display h-l" inView />
        <div style={{ marginTop: 48 }}><Accordion items={p.faq} /></div>
      </section>
      <Closing />
    </>
  );
}

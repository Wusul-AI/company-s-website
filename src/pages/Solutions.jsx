import { useEffect, useRef, useState } from 'react';
import { useSite } from '../App.jsx';
import { PageHead, Reveal, SplitTitle } from '../components/ui.jsx';
import { Closing, SectorArt } from './Home.jsx';

const ICONS = [
  <path key="a" d="M4 8h16M4 12h10M4 16h13" />,
  <path key="b" d="M5 6h14v9H9l-4 3z" />,
  <path key="c" d="M5 19V9M10 19V5M15 19v-7M20 19v-4" />,
  <path key="d" d="M12 4a8 8 0 1 0 8 8M12 8v4l3 2" />,
];
const Icon = ({ i }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICONS[i]}</svg>
);
const Chev = () => <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M6 3l5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>;

function Rail({ items, label }) {
  const { t } = useSite();
  const ref = useRef(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const update = () => {
    const el = ref.current; if (!el) return;
    const x = Math.abs(el.scrollLeft);
    setEdge({ start: x < 8, end: x + el.clientWidth >= el.scrollWidth - 8 });
  };
  useEffect(() => { update(); addEventListener('resize', update); return () => removeEventListener('resize', update); }, []);
  const move = (d) => {
    const el = ref.current; const card = el.querySelector('.card');
    const step = (card?.offsetWidth || 300) + 20;
    el.scrollBy({ left: d * step * (t.dir === 'rtl' ? -1 : 1), behavior: 'smooth' });
  };
  const onKey = (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); move(t.dir === 'rtl' ? -1 : 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); move(t.dir === 'rtl' ? 1 : -1); }
  };
  return (
    <>
      <div className="rail-bar">
        <p className="note">{label}</p>
        <div className="rail-btns">
          <button className="rail-btn" aria-label={t.solutionsPage.prev} disabled={edge.start} onClick={() => move(-1)} style={{ transform: 'scaleX(-1)' }}><Chev /></button>
          <button className="rail-btn" aria-label={t.solutionsPage.next} disabled={edge.end} onClick={() => move(1)}><Chev /></button>
        </div>
      </div>
      <div className="rail" ref={ref} onScroll={update} tabIndex={0} onKeyDown={onKey} aria-label={label} data-lenis-prevent-wheel="">
        {items.map((f, i) => (
          <article className="card" key={f.t}>
            <div className="card-ico"><Icon i={i % 4} /></div>
            <div><h3>{f.t}</h3><p>{f.d}</p></div>
          </article>
        ))}
      </div>
    </>
  );
}

export default function Solutions() {
  const { t, sector, setSector, scrollToEl } = useSite();
  const p = t.solutionsPage;
  useEffect(() => {
    if (!sector) return;
    const id = setTimeout(() => { scrollToEl(document.getElementById('sol-' + sector)); setSector(null); }, 700);
    return () => clearTimeout(id);
  }, []);
  return (
    <>
      <PageHead title={p.title} lead={p.lead} />
      {['ecommerce', 'legal'].map((k) => (
        <section key={k} id={'sol-' + k} className="sol">
          <div className="wrap">
            <div className="sol-head">
              <div>
                <SplitTitle as="h2" lines={[p[k].t]} className="display h-l" inView />
                <Reveal delay={0.1}><p className="lead" style={{ marginTop: 24 }}>{p[k].d}</p></Reveal>
              </div>
              <Reveal y={60}>
                <div className="sector" style={{ minHeight: 'clamp(280px,30vw,400px)', pointerEvents: 'none' }}><SectorArt id={k} /></div>
              </Reveal>
            </div>
            <Rail items={p[k].flows} label={p.flows} />
          </div>
        </section>
      ))}
      <Closing />
    </>
  );
}

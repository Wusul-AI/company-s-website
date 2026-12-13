import { useSite } from '../App.jsx';
import { Mark, PageHead, Reveal, SplitTitle } from '../components/ui.jsx';
import { Closing } from './Home.jsx';

export default function About() {
  const { t } = useSite();
  const p = t.aboutPage;
  return (
    <>
      <PageHead title={p.title} lead={p.lead} />
      <section className="wrap pad" style={{ paddingTop: 0 }}>
        <div className="about-mark">
          <Reveal y={40}><Mark draw label="Wusul" /></Reveal>
          <div>
            <SplitTitle as="h2" lines={[p.markTitle]} className="display h-m" inView />
            <Reveal delay={0.1}><p className="lead" style={{ marginTop: 20, color: 'var(--pearl)' }}>{p.mark}</p></Reveal>
          </div>
        </div>
      </section>
      <section className="light on-light">
        <div className="wrap pad">
          <SplitTitle as="h2" lines={[p.teamTitle]} className="display h-l" inView />
          <div className="team">
            {p.team.map((m, i) => <Reveal key={i} delay={0.1 * i}><h3>{m.t}</h3><p className="muted">{m.d}</p></Reveal>)}
          </div>
          <Reveal><p className="note" style={{ marginTop: 40, color: 'var(--slate)' }}>{p.based}</p></Reveal>
        </div>
      </section>
      <section className="wrap pad">
        <SplitTitle as="h2" lines={[p.valuesTitle]} className="display h-m" inView />
        <ul className="values">{p.values.map((v, i) => <Reveal as="li" key={i} delay={0.06 * i}>{v}</Reveal>)}</ul>
      </section>
      <Closing />
    </>
  );
}

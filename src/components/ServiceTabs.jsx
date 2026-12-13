import { useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { EASE, useSite } from '../App.jsx';
import { Arrow } from './ui.jsx';

/* Small art-directed visuals, one per service. Pure SVG/HTML, no images. */
function Viz({ id, rtl }) {
  const common = { initial: 'a', animate: 'b' };
  if (id === 'agents') {
    const nodes = [[90, 70], [90, 150], [90, 230]];
    return (
      <svg viewBox="0 0 400 300" className="viz-svg" aria-hidden="true" style={{ transform: rtl ? 'scaleX(-1)' : undefined }}>
        <motion.circle cx="290" cy="150" r="46" fill="#0B1029" stroke="#FF6A3D" strokeWidth="1.5" {...common}
          variants={{ a: { scale: 0.6, opacity: 0 }, b: { scale: 1, opacity: 1, transition: { duration: 0.9, ease: EASE } } }} style={{ transformOrigin: '290px 150px' }} />
        <motion.circle cx="290" cy="150" r="62" fill="none" stroke="#FF6A3D" strokeOpacity=".25"
          animate={{ scale: [1, 1.18, 1], opacity: [0.6, 0, 0.6] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }} style={{ transformOrigin: '290px 150px' }} />
        {nodes.map(([x, y], i) => (
          <g key={i}>
            <motion.path d={`M${x + 28} ${y} C 190 ${y}, 200 150, 244 150`} fill="none" stroke="#9AA0B8" strokeWidth="1.2" strokeDasharray="4 6"
              initial={{ pathLength: 0 }} animate={{ pathLength: 1, strokeDashoffset: [0, -40] }}
              transition={{ pathLength: { duration: 1, delay: 0.2 + i * 0.12, ease: EASE }, strokeDashoffset: { duration: 2, repeat: Infinity, ease: 'linear' } }} />
            <motion.rect x={x - 34} y={y - 22} width="68" height="44" rx="12" fill="#121A3A" stroke="#262E4B"
              initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 + i * 0.1, duration: 0.8, ease: EASE }} />
            <rect x={x - 16} y={y - 4} width="32" height="3" rx="1.5" fill="#9AA0B8" opacity=".6" />
            <rect x={x - 16} y={y + 4} width="20" height="3" rx="1.5" fill="#9AA0B8" opacity=".35" />
          </g>
        ))}
        <path d="M276 150 h28 M290 136 v28" stroke="#F4F5F8" strokeWidth="1.5" strokeLinecap="round" opacity=".9" />
      </svg>
    );
  }
  if (id === 'whatsapp') {
    const b = [[0, 'me', 150], [1, 'bot', 210], [2, 'me', 120], [3, 'bot', 190]];
    return (
      <div className="viz-chat" aria-hidden="true">
        {b.map(([i, who, w]) => (
          <motion.div key={i} className={`vb ${who}`} style={{ width: w }}
            initial={{ opacity: 0, y: 16, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.15 + i * 0.35, duration: 0.7, ease: EASE }}>
            <i style={{ width: '80%' }} /><i style={{ width: '55%' }} />
          </motion.div>
        ))}
      </div>
    );
  }
  if (id === 'knowledge') {
    return (
      <div className="viz-doc" aria-hidden="true">
        {[0, 1, 2].map((k) => (
          <motion.div key={k} className="doc" style={{ zIndex: 3 - k }}
            initial={{ opacity: 0, y: 20, rotate: 0 }} animate={{ opacity: 1 - k * 0.25, y: k * -14, x: (rtl ? -1 : 1) * k * 18, rotate: (rtl ? -1 : 1) * k * 3 }}
            transition={{ delay: 0.1 + k * 0.1, duration: 0.9, ease: EASE }}>
            {[90, 70, 84, 60, 76, 50].map((w, j) => (
              <span key={j} className={k === 0 && j === 3 ? 'hit' : ''} style={{ width: w + '%' }}>
                {k === 0 && j === 3 && <motion.b initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.9, duration: 0.8, ease: EASE }} />}
              </span>
            ))}
          </motion.div>
        ))}
      </div>
    );
  }
  // automation
  const pts = [[60, 150], [160, 80], [160, 220], [260, 150], [350, 150]];
  const edges = [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4]];
  return (
    <svg viewBox="0 0 400 300" className="viz-svg" aria-hidden="true" style={{ transform: rtl ? 'scaleX(-1)' : undefined }}>
      {edges.map(([a, c], i) => (
        <motion.line key={i} x1={pts[a][0]} y1={pts[a][1]} x2={pts[c][0]} y2={pts[c][1]} stroke="#262E4B" strokeWidth="1.5"
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: i * 0.12, duration: 0.8, ease: EASE }} />
      ))}
      <motion.circle r="4" fill="#FF6A3D"
        animate={{ cx: [60, 160, 260, 350], cy: [150, 80, 150, 150] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut', repeatDelay: 0.4 }} />
      {pts.map(([x, y], i) => (
        <motion.g key={i} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2 + i * 0.1, type: 'spring', stiffness: 300, damping: 20 }} style={{ transformOrigin: `${x}px ${y}px` }}>
          <rect x={x - 22} y={y - 22} width="44" height="44" rx="14" fill="#0B1029" stroke={i === 4 ? '#FF6A3D' : '#262E4B'} />
          {i === 4 ? <path d={`M${x - 7} ${y} l5 5 l10 -11`} stroke="#FF6A3D" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            : <rect x={x - 8} y={y - 1.5} width="16" height="3" rx="1.5" fill="#9AA0B8" />}
        </motion.g>
      ))}
    </svg>
  );
}

export default function ServiceTabs({ detailed = false }) {
  const { t, svcTab, setSvcTab, go } = useSite();
  const list = t.services;
  const idx = Math.max(0, list.findIndex((s) => s.id === svcTab));
  const s = list[idx];
  const refs = useRef([]);
  const onKey = (e) => {
    const dirMul = t.dir === 'rtl' ? -1 : 1;
    let n = null;
    if (e.key === 'ArrowRight') n = idx + dirMul;
    if (e.key === 'ArrowLeft') n = idx - dirMul;
    if (e.key === 'Home') n = 0;
    if (e.key === 'End') n = list.length - 1;
    if (n === null) return;
    e.preventDefault();
    n = (n + list.length) % list.length;
    setSvcTab(list[n].id);
    refs.current[n]?.focus();
  };

  return (
    <div>
      <div className="tabs" role="tablist" aria-label={t.nav.services} onKeyDown={onKey}>
        {list.map((x, i) => (
          <button key={x.id} ref={(el) => (refs.current[i] = el)} role="tab" id={'tab-' + x.id} aria-controls="svc-panel"
            aria-selected={x.id === s.id} tabIndex={x.id === s.id ? 0 : -1} className="tab" onClick={() => setSvcTab(x.id)}>
            {x.id === s.id && <motion.span layoutId={detailed ? 'tabpill-d' : 'tabpill'} className="tab-pill" transition={{ type: 'spring', stiffness: 420, damping: 36 }} />}
            {x.name}
          </button>
        ))}
      </div>
      <div id="svc-panel" role="tabpanel" aria-labelledby={'tab-' + s.id} style={{ position: 'relative' }}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={s.id + t.dir} className="tab-panel"
            initial={{ opacity: 0, y: 18, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -10, filter: 'blur(4px)', transition: { duration: 0.25 } }} transition={{ duration: 0.6, ease: EASE }}>
            <div>
              <h3 className="display h-m">{s.short}</h3>
              <p className="lead" style={{ marginTop: 20 }}>{s.body}</p>
              {detailed ? (
                <>
                  <ul className="uses">{s.uses.map((u) => <li key={u}>{u}</li>)}</ul>
                  <p className="note" style={{ marginTop: 24 }}><span style={{ color: 'var(--ember)' }}>{t.servicesPage.need}: </span>{s.need}</p>
                </>
              ) : (
                <div style={{ marginTop: 32 }}><a href="#services" className="link" onClick={(e) => { e.preventDefault(); go('services'); }}>{t.home.secondary}<Arrow /></a></div>
              )}
            </div>
            <div className="viz"><Viz id={s.id} rtl={t.dir === 'rtl'} /></div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

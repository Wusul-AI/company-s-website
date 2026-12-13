import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { EASE, useSite } from '../App.jsx';
import { Btn, Chevron, PageHead, Reveal } from '../components/ui.jsx';
import { CONTACT } from '../i18n.js';

function Field({ id, label, value, onChange, error, type = 'text', textarea, autoComplete, full }) {
  const Tag = textarea ? 'textarea' : 'input';
  return (
    <div className={`field${value ? ' filled' : ''}${error ? ' err' : ''}${full ? ' full' : ''}`}>
      <Tag id={id} name={id} type={textarea ? undefined : type} value={value} autoComplete={autoComplete}
        onChange={(e) => onChange(e.target.value)} aria-invalid={!!error} aria-describedby={error ? id + '-e' : undefined} />
      <label htmlFor={id}>{label}</label>
      <AnimatePresence>
        {error && <motion.span id={id + '-e'} className="err-msg" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>{error}</motion.span>}
      </AnimatePresence>
    </div>
  );
}

function Select({ label, placeholder, options, value, onChange, error }) {
  const [open, setOpen] = useState(false);
  const [hl, setHl] = useState(0);
  const ref = useRef(null);
  useEffect(() => {
    const off = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    document.addEventListener('pointerdown', off);
    return () => document.removeEventListener('pointerdown', off);
  }, []);
  const pick = (o) => { onChange(o); setOpen(false); };
  const onKey = (e) => {
    if (['ArrowDown', 'ArrowUp'].includes(e.key)) {
      e.preventDefault();
      if (!open) { setOpen(true); return; }
      setHl((h) => (h + (e.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length);
    } else if ((e.key === 'Enter' || e.key === ' ') && open) { e.preventDefault(); pick(options[hl]); }
    else if (e.key === 'Escape') setOpen(false);
  };
  return (
    <div className={`field full${value ? ' filled' : ''}${error ? ' err' : ''}`} ref={ref}>
      <span id="int-l" className="note" style={{ display: 'block', marginBottom: 10 }}>{label}</span>
      <button type="button" className="select-btn" aria-haspopup="listbox" aria-expanded={open} aria-labelledby="int-l int-v"
        onClick={() => setOpen((o) => !o)} onKeyDown={onKey} style={{ paddingTop: 10 }}>
        <span id="int-v" className={value ? '' : 'ph'}>{value || placeholder}</span><Chevron />
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul className="select-list" role="listbox" aria-labelledby="int-l"
            initial={{ opacity: 0, y: -6, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -4, transition: { duration: 0.15 } }}
            transition={{ duration: 0.35, ease: EASE }} style={{ transformOrigin: 'top' }}>
            {options.map((o, i) => (
              <li key={o} role="option" aria-selected={o === value} className={i === hl ? 'hl' : ''}
                onPointerEnter={() => setHl(i)} onClick={() => pick(o)}>{o}</li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
      {error && <span className="err-msg">{error}</span>}
    </div>
  );
}

function Modal({ onClose, text, p }) {
  const [copied, setCopied] = useState(false);
  const btn = useRef(null);
  useEffect(() => {
    btn.current?.focus();
    const k = (e) => e.key === 'Escape' && onClose();
    addEventListener('keydown', k);
    document.body.style.overflow = 'hidden';
    return () => { removeEventListener('keydown', k); document.body.style.overflow = ''; };
  }, []);
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { setCopied(false); }
  };
  return (
    <motion.div className="scrim" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.35 } }}>
      <motion.div className="modal" role="dialog" aria-modal="true" aria-labelledby="m-t" onClick={(e) => e.stopPropagation()}
        initial={{ opacity: 0, y: 40, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20, scale: 0.97, transition: { duration: 0.3 } }}
        transition={{ type: 'spring', stiffness: 260, damping: 26 }}>
        <motion.svg width="56" height="56" viewBox="0 0 56 56" aria-hidden="true">
          <motion.circle cx="28" cy="28" r="26" fill="none" stroke="#FF6A3D" strokeWidth="1.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8, ease: EASE }} />
          <motion.path d="M18 29l7 7 13-15" fill="none" stroke="#FF6A3D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.5, duration: 0.5, ease: EASE }} />
        </motion.svg>
        <h2 id="m-t" className="display h-m">{p.modalTitle}</h2>
        <p className="muted">{p.modalBody}</p>
        <pre>{text}</pre>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          <Btn onClick={copy}><AnimatePresence mode="wait" initial={false}><motion.span key={copied ? 'c' : 'n'} initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -10, opacity: 0 }} transition={{ duration: 0.25 }}>{copied ? p.copied : p.copy}</motion.span></AnimatePresence></Btn>
          <Btn kind="ghost" onClick={onClose} ref={btn}>{p.done}</Btn>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function Contact() {
  const { t, lang } = useSite();
  const p = t.contactPage;
  const opts = [...t.services.map((s) => s.name), p.other];
  const [f, setF] = useState({ name: '', company: '', email: '', phone: '', interest: '', message: '', pref: lang });
  const [err, setErr] = useState({});
  const [state, setState] = useState('idle');
  const set = (k) => (v) => { setF((o) => ({ ...o, [k]: v })); if (err[k]) setErr((e) => ({ ...e, [k]: undefined })); };

  const submit = (e) => {
    e.preventDefault();
    const x = {};
    if (!f.name.trim()) x.name = p.errors.name;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) x.email = p.errors.email;
    if (!f.interest) x.interest = p.errors.interest;
    if (f.message.trim().length < 10) x.message = p.errors.message;
    setErr(x);
    if (Object.keys(x).length) { document.getElementById(Object.keys(x)[0])?.focus(); return; }
    setState('sending');
    setTimeout(() => setState('done'), 900);
  };
  const summary = [`${p.name}: ${f.name}`, f.company && `${p.company}: ${f.company}`, `${p.email}: ${f.email}`, f.phone && `${p.phone}: ${f.phone}`,
    `${p.interest} ${f.interest}`, `${p.prefLang}: ${f.pref === 'ar' ? 'العربية' : 'English'}`].filter(Boolean).join('\n') + '\n\n' + f.message;

  return (
    <>
      <PageHead title={p.title} lead={p.lead} />
      <section className="wrap" style={{ paddingBottom: 'clamp(96px,12vw,180px)' }}>
        <div className="contact">
          <Reveal>
            <h2 className="h-s" style={{ fontWeight: 600 }}>{p.direct}</h2>
            {CONTACT.email || CONTACT.whatsapp ? (
              <div style={{ display: 'grid', gap: 10, marginTop: 16 }}>
                {CONTACT.email && <a className="link" href={'mailto:' + CONTACT.email}>{CONTACT.email}</a>}
                {CONTACT.whatsapp && <a className="link" href={'https://wa.me/' + CONTACT.whatsapp.replace(/\D/g, '')}>{CONTACT.whatsapp}</a>}
              </div>
            ) : <p className="muted" style={{ marginTop: 12 }}>{p.pending}</p>}
            <p className="note" style={{ marginTop: 32 }}>{t.footer.city}</p>
          </Reveal>
          <Reveal delay={0.1}>
            <form className="form" onSubmit={submit} noValidate>
              <Field id="name" label={p.name} value={f.name} onChange={set('name')} error={err.name} autoComplete="name" />
              <Field id="company" label={p.company} value={f.company} onChange={set('company')} autoComplete="organization" />
              <Field id="email" type="email" label={p.email} value={f.email} onChange={set('email')} error={err.email} autoComplete="email" />
              <Field id="phone" type="tel" label={p.phone} value={f.phone} onChange={set('phone')} autoComplete="tel" />
              <Select label={p.interest} placeholder={p.interestPlaceholder} options={opts} value={f.interest} onChange={set('interest')} error={err.interest} />
              <div className="full">
                <span className="note" id="pref-l">{p.prefLang}</span><br />
                <div className="seg" role="group" aria-labelledby="pref-l">
                  {[['en', 'English'], ['ar', 'العربية']].map(([k, l]) => (
                    <button key={k} type="button" aria-pressed={f.pref === k} onClick={() => set('pref')(k)}>
                      {f.pref === k && <motion.span layoutId="segpill" className="seg-pill" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
                      {l}
                    </button>
                  ))}
                </div>
              </div>
              <Field id="message" textarea full label={p.message} value={f.message} onChange={set('message')} error={err.message} />
              <div className="full">
                <Btn type="submit" disabled={state === 'sending'}>
                  {state === 'sending' ? <><span className="spinner" />{p.sending}</> : p.send}
                </Btn>
              </div>
            </form>
          </Reveal>
        </div>
      </section>
      {createPortal(
        <AnimatePresence>{state === 'done' && <Modal p={p} text={summary} onClose={() => setState('idle')} />}</AnimatePresence>,
        document.body
      )}
    </>
  );
}

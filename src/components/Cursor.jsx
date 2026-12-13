import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring, useReducedMotion } from 'motion/react';
import { MARK_C } from '../markpaths.js';

/* Custom cursor for mouse users: the coral pin from the logo, centred in a ring, that tracks exactly,
   and a soft ring that trails behind on a spring. The ring grows over clickable things,
   tightens on press, and gets out of the way over text fields.
   Touch devices and reduced-motion users keep the normal cursor. */
const CLICKABLE = 'a,button,[role=tab],[role=option],.select-btn,label,summary';
const TEXT = 'input,textarea,[contenteditable=true]';

export default function Cursor() {
  const reduce = useReducedMotion();
  const [on, setOn] = useState(false);
  const [mode, setMode] = useState('idle'); // idle | hover | text
  const [down, setDown] = useState(false);
  const [visible, setVisible] = useState(false);
  const x = useMotionValue(-100), y = useMotionValue(-100);
  // The pin tracks the pointer exactly; the ring floats after it and always settles centred on the pin.
  const rx = useSpring(x, { stiffness: 420, damping: 36, mass: 0.6 });
  const ry = useSpring(y, { stiffness: 420, damping: 36, mass: 0.6 });

  useEffect(() => {
    const fine = matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => setOn(fine.matches && !reduce);
    update();
    fine.addEventListener('change', update);
    return () => fine.removeEventListener('change', update);
  }, [reduce]);

  useEffect(() => {
    document.documentElement.classList.toggle('has-cursor', on);
    if (!on) return;
    const move = (e) => {
      x.set(e.clientX); y.set(e.clientY); setVisible(true);
      const t = e.target instanceof Element ? e.target : null;
      setMode(t?.closest(TEXT) ? 'text' : t?.closest(CLICKABLE) ? 'hover' : 'idle');
    };
    const dn = () => setDown(true), up = () => setDown(false);
    const out = (e) => { if (!e.relatedTarget) setVisible(false); };
    addEventListener('pointermove', move, { passive: true });
    addEventListener('pointerdown', dn); addEventListener('pointerup', up);
    document.addEventListener('pointerout', out);
    return () => {
      removeEventListener('pointermove', move); removeEventListener('pointerdown', dn); removeEventListener('pointerup', up);
      document.removeEventListener('pointerout', out);
      document.documentElement.classList.remove('has-cursor');
    };
  }, [on]);

  if (!on) return null;
  const ringScale = mode === 'hover' ? (down ? 1.3 : 1.7) : down ? 0.75 : 1;
  const show = visible && mode !== 'text';
  return (
    <>
      <motion.div className="cur-ring" aria-hidden="true" style={{ x: rx, y: ry }}
        animate={{ scale: ringScale, opacity: show ? 1 : 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 24 }} />
      <motion.svg className="cur-dot" aria-hidden="true" viewBox="1005 42 183 257" style={{ x, y }}
        animate={{ scale: mode === 'hover' ? 0.8 : down ? 0.75 : 1, opacity: show ? 1 : 0, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 500, damping: 28 }}>
        <path d={MARK_C} fill="#FF6A3D" fillRule="evenodd" />
      </motion.svg>
    </>
  );
}

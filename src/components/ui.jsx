import { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'motion/react';
import { MARK_W, MARK_C } from '../markpaths.js';
import { EASE, useSite } from '../App.jsx';

/* Icons: inline stroke SVG, inherit currentColor */
export const Arrow = ({ size = 16 }) => (
  <svg className="ar" width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M2 8h11M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
export const Chevron = () => (
  <svg className="chev" width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true">
    <path d="M2 3.5l3 3 3-3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
export const Plus = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
    <path d="M7 1v12M1 7h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

/* The Wusul mark, traced from the logo. `draw` animates a stroke reveal from the dot down the curve. */
const CENTER = 'M1116 354 C 900 520 640 690 430 860 C 230 1020 90 1180 90 1420 C 90 1640 260 1790 470 1790 C 640 1790 735 1660 735 1530 C 735 1410 640 1340 545 1350 C 470 1360 430 1420 440 1470';
export function Mark({ draw = false, delay = 0, className, label }) {
  const reduce = useReducedMotion();
  const animate = draw && !reduce;
  const id = useRef('m' + Math.random().toString(36).slice(2, 8)).current;
  return (
    <svg className={className} viewBox="0 20 1230 1850" role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : 'true'}>
      {animate && (
        <defs>
          <mask id={id} maskUnits="userSpaceOnUse" x="-200" y="-200" width="1700" height="2300">
            <motion.path d={CENTER} fill="none" stroke="#fff" strokeWidth="300" strokeLinecap="round"
              initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
              transition={{ duration: 2.2, delay: delay + 0.5, ease: [0.65, 0, 0.35, 1] }} />
          </mask>
        </defs>
      )}
      <path fill="#F4F5F8" fillRule="evenodd" d={MARK_W} mask={animate ? `url(#${id})` : undefined} />
      <motion.path fill="#FF6A3D" fillRule="evenodd" d={MARK_C}
        style={{ transformOrigin: '1110px 140px', transformBox: 'view-box' }}
        initial={animate ? { scale: 0, opacity: 0 } : false}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 16, delay }} />
    </svg>
  );
}

/* Headline whose lines slide up out of a mask. Words, never letters (Arabic letters join). */
export function SplitTitle({ lines, as: Tag = 'h1', className = '', delay = 0, inView = false }) {
  const M = motion[Tag] || motion.h1;
  const container = { hidden: {}, show: { transition: { staggerChildren: 0.09, delayChildren: delay } } };
  const line = { hidden: { y: '110%' }, show: { y: '0%', transition: { duration: 1.1, ease: EASE } } };
  const arr = Array.isArray(lines) ? lines : [lines];
  return (
    <M className={className} variants={container} initial="hidden"
      {...(inView ? { whileInView: 'show', viewport: { once: true, margin: '-10% 0px' } } : { animate: 'show' })}>
      {arr.map((l, i) => (
        <span className="line-mask" key={i}><motion.span variants={line}>{l}</motion.span></span>
      ))}
    </M>
  );
}

/* Fade and rise on entering the viewport. */
export function Reveal({ children, delay = 0, y = 32, className, as = 'div', ...rest }) {
  const M = motion[as];
  return (
    <M className={className} initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-8% 0px' }} transition={{ duration: 1, ease: EASE, delay }} {...rest}>
      {children}
    </M>
  );
}

/* Paragraph whose words light up as it scrolls through the viewport. */
export function ScrollWords({ text, className }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.45'] });
  const words = text.split(' ');
  return (
    <p ref={ref} className={className}>
      {words.map((w, i) => (
        <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>{w}</Word>
      ))}
    </p>
  );
}
function Word({ children, progress, range }) {
  const opacity = useTransform(progress, range, [0.16, 1]);
  return <><motion.span style={{ opacity }}>{children}</motion.span>{' '}</>;
}

/* Buttons and links that route inside the site. */
export function Btn({ to, children, kind = 'primary', onClick, type, disabled, ...rest }) {
  const { go } = useSite();
  const cls = `btn btn-${kind}`;
  const tap = { whileTap: { scale: 0.96 }, transition: { type: 'spring', stiffness: 500, damping: 30 } };
  if (to !== undefined) {
    return (
      <motion.a href={to ? '#' + to : '#'} className={cls} {...tap} {...rest}
        onClick={(e) => { e.preventDefault(); onClick?.(); go(to); }}>
        <span>{children}</span><Arrow />
      </motion.a>
    );
  }
  return <motion.button type={type || 'button'} className={cls} onClick={onClick} disabled={disabled} {...tap} {...rest}>{children}</motion.button>;
}

export function PageHead({ title, lead, eyebrow }) {
  return (
    <header className="page-head wrap">
      {eyebrow && <Reveal className="eyebrow" y={12}>{eyebrow}</Reveal>}
      <SplitTitle lines={[title]} className="display h-xl" delay={0.15} />
      <Reveal delay={0.35}><p className="lead">{lead}</p></Reveal>
    </header>
  );
}

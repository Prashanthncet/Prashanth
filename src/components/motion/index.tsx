import React, { useEffect, useRef, useState } from 'react';
import { isAdminPath } from '../../lib/adminPath';
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
} from 'framer-motion';

import { EASE, EASE_OUT, useMedia } from './utils';

/** Headline reveal: every word slides up out of its own mask, staggered. */
export const Words: React.FC<{
  text: string;
  className?: string;
  delay?: number;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
  stagger?: number;
}> = ({ text, className = '', delay = 0, as = 'span', stagger = 0.06 }) => {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: '-12% 0px' });
  const Tag = motion[as] as typeof motion.span;
  return (
    <Tag ref={ref as React.RefObject<HTMLSpanElement>} className={`inline-block ${className}`} aria-label={text}>
      {text.split(' ').map((w, i) => (
        <span key={i} aria-hidden className="inline-block overflow-hidden pb-[0.08em] align-bottom">
          <motion.span
            className="inline-block"
            initial={{ y: '112%' }}
            animate={inView ? { y: '0%' } : undefined}
            transition={{ duration: 0.9, delay: delay + i * stagger, ease: EASE_OUT }}
          >
            {w}
            {i < text.split(' ').length - 1 ? '\u00A0' : ''}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
};

/** Generic fade/rise on enter. */
export const Reveal: React.FC<{ children: React.ReactNode; delay?: number; className?: string; y?: number }> = ({
  children,
  delay = 0,
  className,
  y = 28,
}) => (
  <motion.div
    className={className}
    initial={{ opacity: 0, y }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-8% 0px' }}
    transition={{ duration: 0.8, delay, ease: EASE_OUT }}
  >
    {children}
  </motion.div>
);

/** Counts up to a numeric prefix of `value` ("50+" → 0…50+). Non-numeric values render as-is. */
export const CountUp: React.FC<{ value: string; className?: string }> = ({ value, className }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const m = /^(\d+(?:\.\d+)?)(.*)$/.exec(value.trim());
  const [n, setN] = useState(m && !reduce ? 0 : m ? Number(m[1]) : 0);
  useEffect(() => {
    if (!m || !inView || reduce) return;
    const c = animate(0, Number(m[1]), { duration: 1.6, ease: EASE_OUT, onUpdate: (v) => setN(Math.round(v)) });
    return () => c.stop();
  }, [inView, reduce, value]); // eslint-disable-line
  return (
    <span ref={ref} className={`tabular ${className ?? ''}`}>
      {m ? `${n}${m[2]}` : value}
    </span>
  );
};

/** Element gently pulled toward the pointer. */
export const Magnetic: React.FC<{ children: React.ReactNode; strength?: number; className?: string }> = ({
  children,
  strength = 0.3,
  className,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 16, mass: 0.4 });
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 16, mass: 0.4 });
  const fine = useMedia('(pointer: fine)');
  return (
    <motion.div
      ref={ref}
      className={`inline-block ${className ?? ''}`}
      style={{ x, y }}
      onPointerMove={(e) => {
        if (!fine || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        x.set((e.clientX - (r.left + r.width / 2)) * strength);
        y.set((e.clientY - (r.top + r.height / 2)) * strength);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.div>
  );
};

/** Endless horizontal ticker. `children` is repeated twice for a seamless loop. */
export const Marquee: React.FC<{ children: React.ReactNode; reverse?: boolean; className?: string }> = ({
  children,
  reverse,
  className = '',
}) => (
  <div className={`flex w-full overflow-hidden ${className}`} aria-hidden>
    <div className={`flex min-w-max shrink-0 ${reverse ? 'animate-marquee-rev' : 'animate-marquee'}`}>
      <div className="flex shrink-0 items-center">{children}</div>
      <div className="flex shrink-0 items-center">{children}</div>
    </div>
  </div>
);

/** Thin accent bar showing page scroll progress. */
export const ScrollProgress: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.3 });
  return <motion.div aria-hidden style={{ scaleX }} className="fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-accent" />;
};

/** Dot + ring cursor for fine pointers. Grows over links/buttons, shows `data-cursor` labels. */
export const Cursor: React.FC = () => {
  const fine = useMedia('(pointer: fine)');
  const reduce = useReducedMotion();
  const on = fine && !reduce;
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const rx = useSpring(x, { stiffness: 260, damping: 26, mass: 0.5 });
  const ry = useSpring(y, { stiffness: 260, damping: 26, mass: 0.5 });
  const [hot, setHot] = useState(false);
  const [label, setLabel] = useState('');
  useEffect(() => {
    if (!on) return;
    document.documentElement.classList.add('has-cursor');
    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      const t = (e.target as HTMLElement | null)?.closest<HTMLElement>('a,button,[role="button"],input,textarea,[data-cursor]');
      setHot(!!t);
      setLabel(t?.dataset.cursor ?? '');
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => {
      window.removeEventListener('pointermove', move);
      document.documentElement.classList.remove('has-cursor');
    };
  }, [on, x, y]);
  if (!on) return null;
  return (
    <>
      <motion.div aria-hidden style={{ x, y }} className="pointer-events-none fixed left-0 top-0 z-[100] -ml-[3px] -mt-[3px] h-[6px] w-[6px] rounded-full bg-accent" />
      <motion.div
        aria-hidden
        style={{ x: rx, y: ry }}
        className="pointer-events-none fixed left-0 top-0 z-[99] flex items-center justify-center"
      >
        <motion.div
          animate={{ width: label ? 84 : hot ? 56 : 30, height: label ? 84 : hot ? 56 : 30, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 24 }}
          className={`-translate-x-1/2 -translate-y-1/2 flex items-center justify-center rounded-full border border-accent text-[11px] font-bold uppercase tracking-wider ${label ? 'bg-accent text-on-accent' : hot ? 'bg-accent/15' : ''}`}
        >
          {label}
        </motion.div>
      </motion.div>
    </>
  );
};

/** One-time intro: counter + name, then the curtain lifts. Skipped for /admin, reduced motion and repeat visits. */
export const Preloader: React.FC<{ name: string; monogram?: string; title?: string }> = ({ name, monogram, title }) => {
  const reduce = useReducedMotion();
  const skip =
    typeof window === 'undefined' ||
    reduce ||
    isAdminPath() ||
    sessionStorage.getItem('intro_seen_v1') === '1';
  const [year] = useState(() => new Date().getFullYear());
  const [done, setDone] = useState(skip);
  const [n, setN] = useState(0);
  useEffect(() => {
    if (done) return;
    document.documentElement.style.overflow = 'hidden';
    const c = animate(0, 100, { duration: 0.7, ease: 'easeOut', onUpdate: (v) => setN(Math.round(v)) });
    const t = window.setTimeout(() => {
      setDone(true);
      sessionStorage.setItem('intro_seen_v1', '1');
    }, 950);
    return () => {
      c.stop();
      window.clearTimeout(t);
      document.documentElement.style.overflow = '';
    };
  }, [done]);
  useEffect(() => {
    if (done) document.documentElement.style.overflow = '';
  }, [done]);
  return (
    <motion.div
      aria-hidden={done}
      initial={false}
      animate={done ? { y: '-100%' } : { y: 0 }}
      transition={{ duration: 0.6, ease: EASE }}
      style={{ pointerEvents: done ? 'none' : 'auto', visibility: skip ? 'hidden' : 'visible' }}
      className="fixed inset-0 z-[200] flex flex-col justify-between bg-[#050505] p-6 text-[#f3efe7] sm:p-10"
    >
      <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-[0.2em]">
        <span>{name}</span>
        <span className="text-[#c8ff2e]">Portfolio {year}</span>
      </div>

      <div className="flex flex-col items-center gap-4 text-center">
        <div className="relative grid h-28 w-28 place-items-center sm:h-32 sm:w-32">
          <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden>
            <circle cx="50" cy="50" r="47" fill="none" stroke="rgba(243,239,231,.14)" strokeWidth="1.5" />
            <circle cx="50" cy="50" r="47" fill="none" stroke="#c8ff2e" strokeWidth="1.5" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - n / 100} />
          </svg>
          <span className="display grid h-20 w-20 place-items-center rounded-full bg-[#c8ff2e] text-2xl text-[#0a0d00] sm:h-24 sm:w-24 sm:text-3xl">
            {monogram || name.slice(0, 2).toUpperCase()}
          </span>
        </div>
        <motion.p
          initial={{ y: 24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.7, ease: EASE_OUT, delay: 0.1 }}
          className="display text-[clamp(1.4rem,4vw,2.4rem)]"
        >
          {name}
          <span className="text-[#c8ff2e]">.</span>
        </motion.p>
        {title && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.6 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="max-w-xs text-sm"
          >
            {title}
          </motion.p>
        )}
      </div>

      <div className="flex items-end justify-between gap-4 text-xs font-semibold uppercase tracking-[0.2em]">
        <span className="opacity-60">Loading portfolio</span>
        <span className="tabular text-[#c8ff2e]">{String(n).padStart(2, '0')}%</span>
      </div>
      <div className="absolute inset-x-0 bottom-0 h-1 origin-left bg-[#c8ff2e]" style={{ transform: `scaleX(${n / 100})` }} />
    </motion.div>
  );
};

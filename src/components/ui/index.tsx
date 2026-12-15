import React from 'react';
import { motion } from 'framer-motion';

/** Fade/slide-in on scroll. */
export const Reveal: React.FC<{
  children: React.ReactNode;
  delay?: number;
  y?: number;
  x?: number;
  className?: string;
}> = ({ children, delay = 0, y = 28, x = 0, className }) => (
  <motion.div
    className={className}
    initial={{ opacity: 0, y, x }}
    whileInView={{ opacity: 1, y: 0, x: 0 }}
    viewport={{ once: true, margin: '-60px' }}
    transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
  >
    {children}
  </motion.div>
);

/** Standard section wrapper: id for nav anchors + consistent padding + container. */
export const Section: React.FC<{
  id: string;
  children: React.ReactNode;
  className?: string;
}> = ({ id, children, className = '' }) => (
  <section id={id} className={`relative py-6 sm:py-8 lg:py-12 ${className}`}>
    <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-10">{children}</div>
  </section>
);

export const SectionHeading: React.FC<{
  index: string;
  eyebrow: string;
  title: string;
  accent?: string;
  desc?: string;
}> = ({ index, eyebrow, title, accent, desc }) => (
  <Reveal className="mb-6 sm:mb-8 max-w-3xl">
    <div className="flex items-center gap-3 font-mono-label text-xs uppercase tracking-[0.14em] text-accent2">
      <span className="grid h-7 w-7 place-items-center rounded-md border border-line text-xs text-muted">{index}</span>
      <span className="h-px w-10 bg-gradient-to-r from-accent to-accent2" />
      {eyebrow}
    </div>
    <h2 className="mt-4 text-2xl sm:text-3xl lg:text-4xl font-bold leading-[1.15]">
      {title} {accent && <span className="grad-text">{accent}</span>}
    </h2>
    {desc && <p className="mt-3 text-sm sm:text-base text-muted">{desc}</p>}
  </Reveal>
);

export const Chip: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span className="inline-flex items-center rounded-full border border-line bg-white/[0.03] px-2.5 py-1 font-mono-label text-xs text-muted">
    {children}
  </span>
);

/** Decorative geometric shape. kind: ring | hex | tri | diamond | square | plus */
export const Geo: React.FC<{
  kind: 'ring' | 'hex' | 'tri' | 'diamond' | 'square' | 'plus';
  className?: string;
}> = ({ kind, className = '' }) => {
  const base = 'pointer-events-none absolute select-none ' + className;
  switch (kind) {
    case 'ring':
      return <div className={`${base} rounded-full border border-accent/40`} />;
    case 'hex':
      return <div className={`${base} clip-hex bg-gradient-to-br from-accent/25 to-accent2/5`} />;
    case 'tri':
      return <div className={`${base} clip-tri bg-gradient-to-b from-accent2/25 to-transparent`} />;
    case 'diamond':
      return <div className={`${base} clip-diamond border border-accent2/40 bg-accent2/5`} />;
    case 'square':
      return <div className={`${base} rotate-12 rounded-xl border border-accent/40`} />;
    case 'plus':
      return (
        <div className={base}>
          <div className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-accent2/60" />
          <div className="absolute left-0 top-1/2 h-px w-full -translate-y-1/2 bg-accent2/60" />
        </div>
      );
  }
};

type IconProps = { size?: number; className?: string };
export const Github: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
    <path d="M12 .5A11.5 11.5 0 0 0 8.4 22.9c.6.1.8-.3.8-.6v-2c-3.2.7-3.9-1.5-3.9-1.5-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.7 1.3 3.4 1 .1-.8.4-1.3.7-1.6-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.2 1.2a11 11 0 0 1 5.8 0c2.2-1.5 3.2-1.2 3.2-1.2.6 1.6.2 2.8.1 3.1.7.8 1.2 1.8 1.2 3.1 0 4.4-2.7 5.4-5.3 5.7.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A11.5 11.5 0 0 0 12 .5Z" />
  </svg>
);
export const Linkedin: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
    <path d="M20.4 20.4h-3.6v-5.6c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9v5.7H9.4V9h3.4v1.6c.5-.9 1.6-1.8 3.4-1.8 3.6 0 4.3 2.4 4.3 5.5v6.1ZM5.3 7.4a2.1 2.1 0 1 1 0-4.2 2.1 2.1 0 0 1 0 4.2ZM7.1 20.4H3.6V9h3.5v11.4Z" />
  </svg>
);

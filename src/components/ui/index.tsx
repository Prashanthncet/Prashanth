import React from 'react';
import { Words, Reveal } from '../motion';
import { useChapter } from '../../context/useSections';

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

export const Chip: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span className="inline-flex items-center rounded-full border border-line px-3 py-1 text-xs font-semibold">{children}</span>
);

/**
 * Chapter header used by every section: outlined chapter number, huge title that rises out of a mask,
 * and a hairline that draws itself.
 */
export const ChapterHead: React.FC<{ id: string; title: string; kicker?: string }> = ({ id, title: fallback, kicker }) => {
  const { no, title } = useChapter(id, fallback);
  return (
  <header className="mb-8 sm:mb-10">
    <div className="flex items-end justify-between gap-6">
      <span className="display outline-text text-[clamp(1.8rem,4.4vw,3.6rem)]" aria-hidden>{no}</span>
      {kicker && <Reveal className="max-w-xs pb-2 text-right text-sm text-muted">{kicker}</Reveal>}
    </div>
    <h2 className="display mt-2 text-[clamp(1.7rem,4.4vw,3.4rem)]">
      <Words text={title} stagger={0.08} />
    </h2>
    <Reveal>
      <div className="mt-6 h-px w-full bg-line" />
    </Reveal>
  </header>
  );
};

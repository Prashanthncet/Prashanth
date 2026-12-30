import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { usePortfolio } from '../../context/usePortfolio';
import type { ExperienceItem } from '../../types/portfolio';
import { ChapterHead } from '../ui';
import { Reveal } from '../motion';

const BASE_TOP = 80; // px, 5rem
const STEP = 20; // px, 1.25rem

/** True while the card is short enough to be pinned without clipping its own content. */
const useFits = (ref: React.RefObject<HTMLElement | null>, index: number): boolean => {
  const [fits, setFits] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const check = () => setFits(el.offsetHeight <= window.innerHeight - (BASE_TOP + index * STEP) - 16);
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    window.addEventListener('resize', check);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', check);
    };
  }, [ref, index]);
  return fits;
};

const TagChip: React.FC<{ children: React.ReactNode; onAccent: boolean }> = ({ children, onAccent }) => (
  <span
    className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${onAccent ? 'border-current' : 'border-line'}`}
  >
    {children}
  </span>
);

const Card: React.FC<{
  item: ExperienceItem;
  index: number;
  total: number;
  progress: MotionValue<number>;
  animate: boolean;
}> = ({ item, index, total, progress, animate }) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const fits = useFits(cardRef, index);
  const pinned = fits;
  const isLast = index === total - 1;
  const onAccent = index === 0;

  // scale/dim as the following cards slide over this one (progress ≈ index / total per card)
  // offsets must stay inside 0..1 and strictly increase (the last card would otherwise exceed 1)
  const a = Math.min((index + 0.15) / total, 0.98);
  const b = Math.min((index + 1) / total, 0.99);
  const c = Math.min((index + 2) / total, 1);
  const scale = useTransform(progress, [a, b, c], isLast ? [1, 1, 1] : [1, 0.97, 0.94]);
  const dim = useTransform(progress, [a, b, c], isLast ? [0, 0, 0] : [0, 0.3, 0.55]);

  const surface = onAccent
    ? 'bg-accent text-on-accent'
    : `border border-line text-ink ${index % 2 === 1 ? 'bg-surface' : 'bg-raised'}`;
  const sub = onAccent ? 'opacity-70' : 'text-muted';

  return (
    <li
      className={isLast ? '' : 'mb-6 sm:mb-10'}
      style={pinned ? { position: 'sticky', top: `calc(5rem + ${index * 1.25}rem)` } : undefined}
    >
      <Reveal y={40}>
        <motion.article
          ref={cardRef}
          style={pinned && animate ? { scale, transformOrigin: 'top center' } : undefined}
          className={`relative flex flex-col justify-between gap-8 overflow-hidden rounded-[2rem] p-6 sm:p-8 lg:min-h-[min(60svh,calc(100svh-8rem))] ${surface}`}
        >
          <div className="grid min-w-0 gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="min-w-0 lg:col-span-5">
              <p className={`label tabular ${onAccent ? 'text-current opacity-70' : ''}`}>
                {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
              </p>
              <p className="display tabular mt-4 break-words text-[clamp(1.0rem,2.08vw,1.76rem)] leading-[1.05]">{item.period}</p>
              {item.location && <p className={`mt-4 text-sm font-semibold ${sub}`}>{item.location}</p>}
            </div>

            <div className="min-w-0 lg:col-span-7">
              <h3 className="break-words font-display text-xl font-bold normal-case leading-[1.05] sm:text-xl">{item.role}</h3>
              <p className="mt-3 break-words text-lg font-semibold sm:text-xl">
                {item.companyUrl ? (
                  <a
                    href={item.companyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center"
                  >
                    <span className="underline-draw">{item.company}</span>
                  </a>
                ) : (
                  item.company
                )}
                {item.companyNote && <span className={`ml-2 text-sm font-medium ${sub}`}>{item.companyNote}</span>}
              </p>

              {item.highlights.length > 0 && (
                <ul className="m-0 mt-6 flex list-none flex-col gap-3 p-0">
                  {item.highlights.map((h, i) => (
                    <li key={i} className="flex min-w-0 items-start gap-4">
                      <span
                        aria-hidden
                        className={`mt-[0.8em] h-[3px] w-6 shrink-0 sm:w-8 ${onAccent ? 'bg-on-accent' : 'bg-accent'}`}
                      />
                      <span className="min-w-0 break-words text-base leading-relaxed sm:text-lg">{h}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {item.tags.length > 0 && (
            <ul className="m-0 flex list-none flex-wrap gap-2 p-0" aria-label="Technologies">
              {item.tags.map((t) => (
                <li key={t}>
                  <TagChip onAccent={onAccent}>{t}</TagChip>
                </li>
              ))}
            </ul>
          )}

          {/* dimming layer: flat colour, no blur */}
          {pinned && animate && (
            <motion.div aria-hidden style={{ opacity: dim }} className="pointer-events-none absolute inset-0 bg-bg" />
          )}
        </motion.article>
      </Reveal>
    </li>
  );
};

export const Experience: React.FC = () => {
  const { data } = usePortfolio();
  const items = data.experience;
  const reduce = useReducedMotion();
  const listRef = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: listRef, offset: ['start start', 'end start'] });

  return (
    <section id="experience" className="relative py-12 sm:py-16" aria-label="Experience">
      <div className="wrap">
        <ChapterHead id="experience" title="Experience" kicker="Where the work happened, newest first." />
        <ol ref={listRef} className="m-0 list-none p-0">
          {items.map((item, i) => (
            <Card key={item.id} item={item} index={i} total={items.length} progress={scrollYProgress} animate={!reduce} />
          ))}
        </ol>
      </div>
    </section>
  );
};

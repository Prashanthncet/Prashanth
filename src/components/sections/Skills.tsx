import React, { useMemo } from 'react';
import { usePortfolio } from '../../context/usePortfolio';
import { ChapterHead, Chip } from '../ui';
import { Marquee, Reveal } from '../motion';

/** Repeat a list until it is long enough that one half of the marquee always spans the viewport. */
const fill = (list: string[], min = 14): string[] => {
  if (list.length === 0) return list;
  const out: string[] = [];
  while (out.length < min) out.push(...list);
  return out;
};

const Ticker: React.FC<{ items: string[]; reverse?: boolean }> = ({ items, reverse }) => (
  <Marquee reverse={reverse}>
    {items.map((s, i) => (
      <span key={`${s}-${i}`} className="flex shrink-0 items-center gap-6 whitespace-nowrap py-3 pr-6 sm:gap-10 sm:pr-10">
        <span className="display outline-text text-[clamp(1.5rem,3.6vw,3rem)]">{s}</span>
        <span aria-hidden className="text-[clamp(1.0rem,2.4vw,2.0rem)] leading-none text-accent">
          ✦
        </span>
      </span>
    ))}
  </Marquee>
);

export const Skills: React.FC = () => {
  const { data } = usePortfolio();
  const categories = data.skillCategories;

  const { rowA, rowB } = useMemo(() => {
    const all = Array.from(new Set(categories.flatMap((c) => c.skills)));
    const half = Math.floor(all.length / 2);
    return { rowA: fill(all), rowB: fill([...all.slice(half), ...all.slice(0, half)]) };
  }, [categories]);

  return (
    <section id="skills" className="relative py-12 sm:py-16" aria-label="Skills">
      <div className="wrap">
        <ChapterHead id="skills" title="Skills" kicker="Everything I build with, grouped by discipline." />
      </div>

      {rowA.length > 0 && (
        <div className="my-4 flex flex-col gap-2 sm:gap-4">
          <Ticker items={rowA} />
          <Ticker items={rowB} reverse />
        </div>
      )}

      <div className="wrap mt-12 sm:mt-20">
        <ul className="m-0 list-none border-t border-line p-0">
          {categories.map((c, i) => (
            <li key={c.id} className="row-wipe border-b border-line">
              <Reveal y={16}>
                <div className="grid gap-4 px-2 py-6 sm:px-4 lg:grid-cols-12 lg:items-start lg:gap-8">
                  <span className="tabular label lg:col-span-1">{String(i + 1).padStart(2, '0')}</span>
                  <h3 className="min-w-0 break-words font-display text-2xl font-bold normal-case leading-tight sm:text-2xl lg:col-span-4">
                    {c.title}
                  </h3>
                  <p className="min-w-0 text-sm text-muted lg:col-span-3">{c.description}</p>
                  <ul className="m-0 flex min-w-0 list-none flex-wrap gap-2 p-0 lg:col-span-4 lg:justify-end">
                    {c.skills.map((s) => (
                      <li key={s}>
                        <Chip>{s}</Chip>
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, ChevronDown, HeartHandshake } from 'lucide-react';
import { usePortfolio } from '../../context/usePortfolio';
import { Geo, Reveal } from '../ui';

/** Split layout: sticky story panel + expandable impact accordion. */
export const Volunteering: React.FC = () => {
  const { data } = usePortfolio();
  const [open, setOpen] = useState<string | null>(data.volunteer[0]?.id ?? null);
  if (data.volunteer.length === 0) return null;
  return (
    <div className="mt-8 grid grid-cols-1 gap-6 sm:mt-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-12">
      <Reveal className="lg:sticky lg:top-28 lg:self-start">
        <div className="card relative overflow-hidden p-6 sm:p-8">
          <Geo kind="tri" className="-bottom-6 -right-6 h-32 w-32 animate-float-slow" />
          <Geo kind="ring" className="-left-10 -top-10 h-32 w-32" />
          <span className="clip-hex grad-bg relative grid h-14 w-14 place-items-center"><HeartHandshake size={24} /></span>
          <p className="relative mt-5 font-mono-label text-xs uppercase tracking-[0.14em] text-accent2">Giving back</p>
          <h3 className="relative mt-2 text-2xl font-bold sm:text-3xl">Volunteering</h3>
          <p className="relative mt-3 text-muted">Sharing technology with the next generation through hands-on teaching and community projects.</p>
          <p className="relative mt-5 font-display text-3xl font-bold grad-text">{String(data.volunteer.length).padStart(2, '0')}<span className="ml-2 text-sm font-normal text-muted">initiatives</span></p>
        </div>
      </Reveal>

      <ul className="space-y-3">
        {data.volunteer.map((v, i) => {
          const on = open === v.id;
          return (
            <Reveal key={v.id} delay={i * 0.08}>
              <li className={`overflow-hidden rounded-2xl border transition-colors duration-300 ${on ? 'border-accent bg-surface' : 'border-line bg-surface/50 hover:border-accent/50'}`}>
                <button
                  onClick={() => setOpen(on ? null : v.id)}
                  aria-expanded={on}
                  className="flex min-h-[64px] w-full items-center gap-4 p-4 text-left sm:p-5"
                >
                  <span className="font-display text-2xl font-bold text-line tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block break-words font-semibold leading-snug">{v.role}</span>
                    <span className="block break-words text-sm text-muted">{v.organization} · {v.period}</span>
                  </span>
                  <motion.span animate={{ rotate: on ? 180 : 0 }} className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-line"><ChevronDown size={16} /></motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {on && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <div className="space-y-3 border-t border-line px-4 pb-5 pt-4 sm:px-5 sm:pl-[4.5rem]">
                        {v.highlights.map((h, k) => (
                          <p key={k} className="flex gap-3 break-words text-sm text-muted sm:text-base">
                            <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rotate-45 grad-bg" />{h}
                          </p>
                        ))}
                        {v.link && (
                          <a href={v.link} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-accent2 hover:underline">
                            Learn more <ArrowUpRight size={14} />
                          </a>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            </Reveal>
          );
        })}
      </ul>
    </div>
  );
};

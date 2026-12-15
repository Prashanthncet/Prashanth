import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { usePortfolio } from '../../context/usePortfolio';
import { Chip, Geo, Github, Reveal, Section, SectionHeading } from '../ui';

export const Projects: React.FC = () => {
  const { data } = usePortfolio();
  const list = data.projects;
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  if (list.length === 0) return null;
  const idx = Math.min(i, list.length - 1);
  const p = list[idx];
  const pick = (n: number) => {
    setDir(n >= idx ? 1 : -1);
    setI((n + list.length) % list.length);
  };

  return (
    <Section id="projects">
      <Geo kind="hex" className="-left-10 top-24 hidden h-40 w-40 animate-float lg:block" />
      <SectionHeading index="04" eyebrow="Projects" title="Selected" accent="work" desc="Pick a project to explore what I built, how, and with what." />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-8">
        {/* Index rail */}
        <Reveal x={-24} y={0} className="min-w-0">
          <ul role="tablist" aria-label="Projects" className="flex gap-3 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
            {list.map((it, n) => {
              const on = n === idx;
              return (
                <li key={it.id} className="min-w-[78%] shrink-0 sm:min-w-[55%] lg:min-w-0">
                  <button
                    role="tab"
                    aria-selected={on}
                    onClick={() => pick(n)}
                    className={`group relative flex min-h-[72px] w-full items-center gap-4 overflow-hidden rounded-2xl border p-4 text-left transition-all duration-300 ${
                      on ? 'border-accent bg-surface shadow-lg shadow-accent/10' : 'border-line bg-surface/40 hover:border-accent/50 hover:bg-surface/70'
                    }`}
                  >
                    {on && <motion.span layoutId="proj-bar" className="absolute inset-y-0 left-0 w-1 grad-bg" />}
                    <span className={`font-display text-3xl font-bold tabular-nums transition-colors ${on ? 'grad-text' : 'text-line'}`}>
                      {String(n + 1).padStart(2, '0')}
                    </span>
                    <span className="min-w-0">
                      <span className="block font-mono-label text-xs uppercase tracking-widest text-accent2">{it.category}</span>
                      <span className="block break-words font-semibold leading-snug">{it.title}</span>
                    </span>
                    <ArrowUpRight size={16} className={`ml-auto shrink-0 transition-all ${on ? 'translate-x-0 text-accent2 opacity-100' : '-translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-60'}`} />
                  </button>
                </li>
              );
            })}
          </ul>
        </Reveal>

        {/* Detail panel */}
        <Reveal x={24} y={0} className="min-w-0">
          <div className="card relative min-h-[26rem] overflow-hidden p-5 sm:p-8">
            <div aria-hidden className="geo-grid absolute inset-0 opacity-40" />
            <Geo kind="ring" className="-right-16 -top-16 h-56 w-56 animate-spin-slow" />
            <AnimatePresence mode="wait" custom={dir}>
              <motion.div
                key={p.id}
                custom={dir}
                initial={{ opacity: 0, x: 40 * dir }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -40 * dir }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="relative min-w-0"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="grad-bg rounded-full px-3 py-1 text-xs font-semibold">{p.metricBadge}</span>
                  <span className="font-mono-label text-xs uppercase tracking-wider text-muted">{p.period}</span>
                </div>
                <h3 className="mt-4 break-words text-xl font-bold leading-tight sm:text-2xl lg:text-3xl">{p.title}</h3>
                <p className="mt-3 break-words text-sm text-muted sm:text-base">{p.summary}</p>
                <ul className="mt-6 space-y-3">
                  {p.highlights.map((h, k) => (
                    <motion.li
                      key={k}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.12 + k * 0.08 }}
                      className="flex gap-3 break-words text-sm text-muted sm:text-base"
                    >
                      <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rotate-45 grad-bg" />
                      {h}
                    </motion.li>
                  ))}
                </ul>
                <div className="mt-6 flex flex-wrap gap-2">{p.tech.map((t) => <Chip key={t}>{t}</Chip>)}</div>
              </motion.div>
            </AnimatePresence>

            <div className="relative mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
              <div className="flex flex-wrap gap-3">
                {p.githubUrl && (
                  <a href={p.githubUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line px-4 text-sm font-semibold transition hover:-translate-y-0.5 hover:border-accent">
                    <Github size={16} /> Source
                  </a>
                )}
                {p.liveUrl && (
                  <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className="grad-bg inline-flex min-h-11 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition hover:-translate-y-0.5">
                    Live demo <ArrowUpRight size={16} />
                  </a>
                )}
              </div>
              <div className="flex items-center gap-2">
                <span className="mr-2 font-mono-label text-xs text-muted">{idx + 1} / {list.length}</span>
                <button onClick={() => pick(idx - 1)} aria-label="Previous project" className="grid h-11 w-11 place-items-center rounded-xl border border-line transition hover:border-accent hover:text-accent2"><ArrowLeft size={16} /></button>
                <button onClick={() => pick(idx + 1)} aria-label="Next project" className="grid h-11 w-11 place-items-center rounded-xl border border-line transition hover:border-accent hover:text-accent2"><ArrowRight size={16} /></button>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </Section>
  );
};

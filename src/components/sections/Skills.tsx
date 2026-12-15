import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Geo, Reveal, Section, SectionHeading } from '../ui';
import { usePortfolio } from '../../context/usePortfolio';

const Ring: React.FC<{ pct: number }> = ({ pct }) => {
  const r = 18;
  const c = 2 * Math.PI * r;
  return (
    <svg width="48" height="48" viewBox="0 0 48 48" aria-hidden className="shrink-0 -rotate-90">
      <circle cx="24" cy="24" r={r} fill="none" stroke="var(--rule)" strokeWidth="4" />
      <motion.circle
        cx="24" cy="24" r={r} fill="none" stroke="var(--accent)" strokeWidth="4" strokeLinecap="round"
        strokeDasharray={c}
        initial={false}
        animate={{ strokeDashoffset: c * (1 - pct) }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      />
    </svg>
  );
};

export const Skills: React.FC = () => {
  const { data } = usePortfolio();
  const cats = data.skillCategories;
  const [active, setActive] = useState(0);
  if (cats.length === 0) return null;
  const idx = Math.min(active, cats.length - 1);
  const cur = cats[idx];
  const total = Math.max(1, ...cats.map((c) => c.skills.length));
  const all = Array.from(new Set(cats.flatMap((c) => c.skills)));

  return (
    <Section id="skills">
      <Geo kind="hex" className="-left-10 top-40 hidden h-36 w-36 animate-float lg:block" />
      <SectionHeading index="02" eyebrow="Skills" title="Tools &" accent="technologies" desc="The stack I build with — grouped by discipline." />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-8">
        {/* category rail */}
        <Reveal x={-24} y={0} className="min-w-0">
          <ul role="tablist" aria-label="Skill categories" className="grid grid-cols-1 gap-3 min-[560px]:grid-cols-2 lg:grid-cols-1">
            {cats.map((c, i) => {
              const on = i === idx;
              return (
                <li key={c.id}>
                  <button
                    role="tab"
                    aria-selected={on}
                    onClick={() => setActive(i)}
                    className={`group relative flex min-h-[76px] w-full items-center gap-4 overflow-hidden rounded-2xl border p-4 text-left transition-all duration-300 ${
                      on ? 'border-accent bg-surface shadow-lg shadow-accent/10' : 'border-line bg-surface/40 hover:border-accent/50'
                    }`}
                  >
                    <span className="relative grid h-12 w-12 shrink-0 place-items-center">
                      <Ring pct={c.skills.length / total} />
                      <span className="absolute font-mono-label text-xs font-semibold">{c.skills.length}</span>
                    </span>
                    <span className="min-w-0">
                      <span className="block break-words font-semibold leading-snug">{c.title}</span>
                      <span className="block font-mono-label text-xs uppercase tracking-widest text-muted">{String(i + 1).padStart(2, '0')} · {c.skills.length} skills</span>
                    </span>
                    {on && <motion.span layoutId="skill-bar" className="absolute inset-y-0 right-0 w-1 grad-bg" />}
                  </button>
                </li>
              );
            })}
          </ul>
        </Reveal>

        {/* skill map */}
        <Reveal x={24} y={0} className="min-w-0">
          <div className="card relative min-h-[22rem] overflow-hidden p-5 sm:p-8">
            <div aria-hidden className="dots absolute inset-0 opacity-40" />
            <Geo kind="ring" className="-bottom-20 -right-20 h-64 w-64 animate-spin-slow" />
            <AnimatePresence mode="wait">
              <motion.div key={cur.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="relative">
                <h3 className="break-words text-lg font-bold sm:text-xl">{cur.title}</h3>
                <p className="mt-2 max-w-2xl break-words text-muted">{cur.description}</p>
                <ul className="mt-6 grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 xl:grid-cols-3">
                  {cur.skills.map((s, k) => (
                    <motion.li
                      key={s}
                      initial={{ opacity: 0, scale: 0.85, y: 14 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      transition={{ delay: k * 0.04, type: 'spring', stiffness: 260, damping: 20 }}
                      whileHover={{ y: -4 }}
                      className="group flex min-h-14 min-w-0 items-center gap-3 rounded-xl border border-line bg-bg/50 p-2.5 transition-colors hover:border-accent"
                    >
                      <span className="clip-hex grad-bg grid h-10 w-10 shrink-0 place-items-center font-display text-sm font-bold transition-transform duration-300 group-hover:rotate-[30deg]">
                        <span className="transition-transform duration-300 group-hover:-rotate-[30deg]">{s.replace(/[^a-z0-9]/gi, '').slice(0, 2)}</span>
                      </span>
                      <span className="min-w-0 break-words text-sm font-medium leading-tight">{s}</span>
                    </motion.li>
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>
          </div>
        </Reveal>
      </div>

      {/* twin marquees */}
      <div aria-hidden className="relative -mx-4 mt-8 space-y-3 overflow-hidden sm:-mx-6 lg:-mx-10">
        {[0, 1].map((row) => (
          <div key={row} className="flex w-max gap-3 font-mono-label text-xs [animation-duration:38s]" style={{ animation: `marquee 38s linear infinite ${row ? 'reverse' : 'normal'}` }}>
            {[...all, ...all, ...all, ...all].map((s, i) => (
              <span key={i} className="rounded-full border border-line bg-surface/50 px-4 py-1.5 text-muted">{row ? [...all].reverse()[i % all.length] : s}</span>
            ))}
          </div>
        ))}
      </div>
    </Section>
  );
};

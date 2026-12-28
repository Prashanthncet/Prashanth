import { Cpu, Database, Layers, Terminal } from 'lucide-react';
import { usePortfolio } from '../context/usePortfolio';

const ICONS = [Terminal, Layers, Database, Cpu];
const ACCENTS = [
  'text-[var(--primary)] border-[var(--primary)]/30 bg-[var(--primary)]/10',
  'text-[var(--emerald)] border-[var(--emerald)]/30 bg-[var(--emerald)]/10',
  'text-[var(--amber)] border-[var(--amber)]/30 bg-[var(--amber)]/10',
  'text-[var(--primary)] border-[var(--primary)]/30 bg-[var(--primary)]/10',
];

export function BentoSkillsSection() {
  const { data } = usePortfolio();

  return (
    <section id="skills" className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--ink-muted)]">
            Technical Stack
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold text-[var(--ink)] sm:text-4xl">
            Full-Stack MERN &amp; Applied AI Architecture
          </h2>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-6">
          {data.skillCategories.map((cat, idx) => {
            const Icon = ICONS[idx % ICONS.length];
            const accent = ACCENTS[idx % ACCENTS.length];
            const spanClass =
              idx === 1 || idx === 3 ? 'md:col-span-4' : 'md:col-span-2';
            return (
              <div
                key={cat.id}
                className={`bento-card rounded-3xl p-6 ${spanClass}`}
              >
                <div className="flex items-center gap-3">
                  <span className={`grid h-9 w-9 place-items-center rounded-xl border ${accent}`}>
                    <Icon size={17} />
                  </span>
                  <h3 className="font-display text-lg font-semibold text-[var(--ink)]">
                    {cat.title}
                  </h3>
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-[var(--ink-muted)]">
                  {cat.description}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {cat.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full border border-[var(--rule)] bg-[var(--chip-bg)] px-3 py-1 text-xs font-medium text-[var(--ink)]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

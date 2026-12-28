import { Briefcase } from 'lucide-react';
import { usePortfolio } from '../context/usePortfolio';

export function ExperienceSection() {
  const { data } = usePortfolio();

  return (
    <section id="experience" className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--ink-muted)]">
            Career Timeline
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold text-[var(--ink)] sm:text-4xl">
            Engineering &amp; Technical Mentorship
          </h2>
        </div>

        <div className="mt-10 space-y-4">
          {data.experience.map((exp, idx) => (
            <article key={exp.id} className="bento-card rounded-3xl p-6 sm:p-7">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3.5">
                  <span
                    className={`mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-xl border ${
                      idx === 0
                        ? 'border-emerald-500/30 bg-emerald-500/15 text-[var(--emerald)]'
                        : 'border-[var(--rule)] bg-[var(--chip-bg)] text-[var(--ink-muted)]'
                    }`}
                  >
                    <Briefcase size={17} />
                  </span>
                  <div>
                    <h3 className="font-display text-xl font-semibold text-[var(--ink)]">
                      {exp.role}
                    </h3>
                    <p className="text-sm font-medium text-[var(--ink-soft)]">
                      {exp.company}
                      {exp.companyNote ? ` (${exp.companyNote})` : ''} ·{' '}
                      <span className="text-[var(--ink-muted)]">{exp.location}</span>
                    </p>
                  </div>
                </div>
                <span className="rounded-full border border-[var(--rule)] bg-[var(--chip-bg)] px-3 py-1 text-xs font-medium text-[var(--ink)] tabular-nums">
                  {exp.period}
                </span>
              </div>

              <ul className="mt-4 space-y-2 text-sm leading-relaxed text-[var(--ink-muted)]">
                {exp.highlights.map((h, i) => (
                  <li key={i} className="flex gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--primary)]" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {exp.tags.map((t) => (
                  <span
                    key={t}
                    className="rounded-full bg-[var(--chip-bg)] px-2.5 py-1 text-[11px] font-medium text-[var(--ink-muted)]"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

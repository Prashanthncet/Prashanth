import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { usePortfolio } from '../context/usePortfolio';
import { Github } from '../components/ui';

export function ProjectsSection() {
  const { data } = usePortfolio();
  const [category, setCategory] = useState('All');

  const categories = [
    'All',
    ...Array.from(new Set(data.projects.map((p) => p.category))),
  ];
  const visible =
    category === 'All'
      ? data.projects
      : data.projects.filter((p) => p.category === category);

  return (
    <section id="projects" className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--ink-muted)]">
              Selected Work
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-[var(--ink)] sm:text-4xl">
              Shipped Platforms &amp; AI Systems
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  category === cat
                    ? 'bg-[var(--primary)] text-white'
                    : 'border border-[var(--rule)] bg-[var(--chip-bg)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {visible.map((proj) => (
            <article
              key={proj.id}
              className="bento-card flex flex-col justify-between rounded-3xl p-6"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--emerald)]">
                      {proj.category} · {proj.period}
                    </span>
                    <h3 className="mt-1 font-display text-xl font-semibold text-[var(--ink)]">
                      {proj.title}
                    </h3>
                  </div>
                  {proj.metricBadge && (
                    <span className="shrink-0 rounded-full border border-[var(--amber)]/30 bg-[var(--amber)]/10 px-2.5 py-1 text-[11px] font-semibold text-[var(--amber)]">
                      {proj.metricBadge}
                    </span>
                  )}
                </div>

                <p className="mt-3 text-sm leading-relaxed text-[var(--ink-muted)]">
                  {proj.summary}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {proj.tech.map((t) => (
                    <span
                      key={t}
                      className="rounded-full border border-[var(--rule)] bg-[var(--chip-bg)] px-2.5 py-1 text-[11px] font-medium text-[var(--ink)]"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-2.5 border-t border-[var(--rule)] pt-4">
                {proj.liveUrl && (
                  <a
                    href={proj.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--primary)] px-4 py-1.5 text-xs font-semibold text-white transition hover:opacity-90"
                  >
                    Live Platform <ExternalLink size={12} />
                  </a>
                )}
                <a
                  href={proj.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--rule)] bg-[var(--chip-bg)] px-4 py-1.5 text-xs font-semibold text-[var(--ink)] transition hover:border-[var(--primary)]"
                >
                  <Github size={13} /> Repository
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

import { Award, ExternalLink, GraduationCap, HeartHandshake } from 'lucide-react';
import { usePortfolio } from '../context/usePortfolio';

export function CredentialsSection() {
  const { data } = usePortfolio();

  return (
    <section id="credentials" className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--ink-muted)]">
            Recognition &amp; Education
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold text-[var(--ink)] sm:text-4xl">
            Copyright, Degrees &amp; Certifications
          </h2>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {/* Official Copyright Highlight */}
          {data.awards.map((a) => (
            <div
              key={a.id}
              className="bento-card rounded-3xl border-[var(--amber)]/35 p-6 md:col-span-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--amber)]">
                  <Award size={15} /> {a.regNumber} · {a.year}
                </span>
                <span className="rounded-full bg-[var(--amber)]/15 px-3 py-1 text-[11px] font-semibold text-[var(--amber)]">
                  Government of India Copyright
                </span>
              </div>
              <h3 className="mt-2 font-display text-xl font-semibold text-[var(--ink)]">
                {a.title}
              </h3>
              <p className="text-xs text-[var(--ink-muted)]">{a.organization}</p>
              <p className="mt-3 text-sm leading-relaxed text-[var(--ink-muted)]">
                {a.description}
              </p>
            </div>
          ))}

          {/* Education */}
          <div className="bento-card rounded-3xl p-6">
            <h3 className="flex items-center gap-2 font-display text-lg font-semibold text-[var(--ink)]">
              <GraduationCap size={18} className="text-[var(--primary)]" /> Education
            </h3>
            <div className="mt-4 space-y-4">
              {data.education.map((edu) => (
                <div
                  key={edu.id}
                  className="rounded-2xl border border-[var(--rule)] bg-[var(--chip-bg)] p-4"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h4 className="font-semibold text-[var(--ink)]">{edu.degree}</h4>
                    <span className="text-xs font-semibold text-[var(--emerald)] tabular-nums">
                      {edu.score}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[var(--ink-muted)]">
                    {edu.institution} · {edu.period}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Volunteering */}
          <div className="bento-card rounded-3xl p-6">
            <h3 className="flex items-center gap-2 font-display text-lg font-semibold text-[var(--ink)]">
              <HeartHandshake size={18} className="text-[var(--emerald)]" /> STEM Volunteering
            </h3>
            <div className="mt-4 space-y-4">
              {data.volunteer.map((v) => (
                <div
                  key={v.id}
                  className="rounded-2xl border border-[var(--rule)] bg-[var(--chip-bg)] p-4"
                >
                  <p className="text-xs font-semibold text-[var(--emerald)]">
                    {v.organization} · {v.period}
                  </p>
                  <h4 className="mt-1 font-semibold text-[var(--ink)]">{v.role}</h4>
                  <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[var(--ink-muted)]">
                    {v.highlights.map((h, i) => (
                      <li key={i}>• {h}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 8 Certifications */}
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {data.certifications.map((c) => (
            <div
              key={c.id}
              className="bento-card flex items-center justify-between gap-3 rounded-2xl p-4"
            >
              <div className="flex min-w-0 items-center gap-3">
                {c.image && (
                  <img
                    src={c.image}
                    alt={c.title}
                    className="h-9 w-9 shrink-0 rounded-lg object-cover"
                  />
                )}
                <div className="min-w-0">
                  <p
                    className="truncate text-xs font-semibold text-[var(--ink)]"
                    title={c.title}
                  >
                    {c.title}
                  </p>
                  <p className="truncate text-[11px] text-[var(--ink-muted)]">
                    {c.issuer}
                    {c.date ? ` · ${c.date}` : ''}
                  </p>
                </div>
              </div>
              {c.url && (
                <a
                  href={c.url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Verify ${c.title}`}
                  className="shrink-0 text-[var(--ink-muted)] hover:text-[var(--primary)]"
                >
                  <ExternalLink size={14} />
                </a>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

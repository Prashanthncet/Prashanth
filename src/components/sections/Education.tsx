import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { usePortfolio } from '../../context/usePortfolio';
import type { CertificationItem } from '../../types/portfolio';
import { Reveal } from '../motion';
import { ChapterHead } from '../ui';

const CertRow: React.FC<{ c: CertificationItem }> = ({ c }) => {
  const body = (
    <>
      <div className="min-w-0 flex-1 basis-64">
        <h4 className="font-display break-words text-xl font-bold leading-tight sm:text-2xl lg:text-xl">{c.title}</h4>
        <p className="text-muted mt-1 break-words text-sm">{c.issuer}</p>
      </div>
      <div className="flex shrink-0 items-center gap-4 sm:gap-6">
        {c.image && <img src={c.image} alt={c.title} loading="lazy" className="h-10 w-auto max-w-28 rounded-md object-contain" />}
        <span className="text-muted tabular text-sm font-semibold">{c.date}</span>
        {c.url && <ArrowUpRight aria-hidden size={28} className="shrink-0 transition-transform duration-500 group-hover:rotate-45 group-focus-visible:rotate-45" />}
      </div>
    </>
  );
  const cls = 'row-wipe group flex min-h-11 flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-line px-2 py-6 sm:px-6';
  return c.url ? (
    <a href={c.url} target="_blank" rel="noreferrer" className={cls} aria-label={`${c.title} — ${c.issuer} (opens in a new tab)`}>
      {body}
    </a>
  ) : (
    <div className={cls}>{body}</div>
  );
};

export const Education: React.FC = () => {
  const { data } = usePortfolio();
  const { education, certifications } = data;
  if (education.length === 0 && certifications.length === 0) return null;

  return (
    <section id="education" className="relative py-12 sm:py-16">
      <div className="wrap">
        <ChapterHead id="education" title="Education" kicker="Where I learned the fundamentals, and what I keep learning." />

        {education.length > 0 && (
          <div className="border-b border-line">
            {education.map((e) => (
              <Reveal key={e.id}>
                <article className="grid min-w-0 gap-6 border-t border-line py-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.4fr)] lg:gap-12 lg:py-14">
                  <div className="min-w-0">
                    <p className="label tabular break-words">{e.period}</p>
                    <p className="text-muted mt-1 break-words text-sm">{e.location}</p>
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-display break-words text-[clamp(1.18rem,3.22vw,2.63rem)] font-bold leading-[1.02]">{e.institution}</h3>
                    <p className="mt-4 break-words text-base sm:text-xl">{e.degree}</p>
                    {e.score && (
                      <span className="mt-5 inline-block max-w-full break-words rounded-full bg-accent px-4 py-2 text-sm font-bold text-on-accent">
                        {e.score}
                      </span>
                    )}
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        )}

        {certifications.length > 0 && (
          <div className="mt-20 sm:mt-28">
            <Reveal>
              <div className="mb-8 flex items-end justify-between gap-4">
                <h3 className="display text-[clamp(1.24rem,3.72vw,2.79rem)]">Certifications</h3>
                <span className="label tabular pb-2" aria-hidden>
                  {String(certifications.length).padStart(2, '0')}
                </span>
              </div>
            </Reveal>
            <div className="border-b border-line">
              {certifications.map((c) => (
                <Reveal key={c.id} y={16}>
                  <CertRow c={c} />
                </Reveal>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

import React from 'react';
import {  GraduationCap, MapPin } from 'lucide-react';
import { usePortfolio } from '../../context/usePortfolio';
import { Certifications } from './Certifications';
import { Geo, Reveal, Section, SectionHeading } from '../ui';

/** Pull the last 4-digit year out of a period string, falling back to the string itself. */
function yearOf(period: string): string {
  const m = period.match(/(19|20)\d{2}/g);
  return m ? m[m.length - 1] : period;
}

export const Education: React.FC = () => {
  const { data } = usePortfolio();
  return (
    <Section id="education">
      <Geo kind="diamond" className="left-0 top-24 hidden h-24 w-24 animate-float md:block" />
      <SectionHeading index="05" eyebrow="Education" title="Learning" accent="foundations" desc="Formal study and continuing certifications." />

      <div className="space-y-6 sm:space-y-8">
        {data.education.map((e, i) => (
          <Reveal key={e.id} delay={i * 0.05} x={i % 2 ? 28 : -28} y={0}>
            <article
              className={`group relative w-full min-w-0 md:w-[88%] ${i % 2 ? 'md:ml-auto' : ''}`}
            >
              <div className="card relative overflow-hidden p-5 transition-transform duration-300 group-hover:-translate-y-1 sm:p-7">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-2 -top-4 select-none font-display text-7xl font-black leading-none text-ink/[0.06] sm:text-8xl lg:text-9xl"
                >
                  {yearOf(e.period)}
                </span>
                <Geo kind="square" className="-bottom-8 -left-8 h-24 w-24 opacity-50 transition-transform duration-500 group-hover:rotate-45" />
                <div className="relative flex min-w-0 flex-col gap-4 sm:flex-row sm:items-start">
                  <div className="clip-hex grid h-14 w-14 shrink-0 place-items-center grad-bg" aria-hidden="true">
                    <GraduationCap size={22} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-mono-label text-xs uppercase tracking-widest text-accent2">{e.period}</p>
                    <h3 className="mt-1 break-words text-lg font-bold sm:text-xl">{e.institution}</h3>
                    <p className="mt-1 break-words text-sm text-muted sm:text-base">{e.degree}</p>
                    {e.location && (
                      <p className="mt-2 flex items-center gap-1.5 text-xs text-muted">
                        <MapPin size={13} aria-hidden="true" /> {e.location}
                      </p>
                    )}
                  </div>
                  {e.score && (
                    <div
                      aria-label={`Score ${e.score}`}
                      className="relative shrink-0 self-start rounded-xl border border-accent/40 bg-accent/10 px-4 py-2 text-center"
                    >
                      <div className="font-mono-label text-xs uppercase tracking-widest text-muted">Score</div>
                      <div className="grad-text break-words font-display text-xl font-bold">{e.score}</div>
                    </div>
                  )}
                </div>
              </div>
            </article>
          </Reveal>
        ))}
      </div>

      <Certifications />
    </Section>
  );
};

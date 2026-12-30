import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { usePortfolio } from '../../context/usePortfolio';
import { Reveal } from '../motion';
import { ChapterHead } from '../ui';

export const Awards: React.FC = () => {
  const { data } = usePortfolio();
  const { awards, volunteer } = data;
  if (awards.length === 0 && volunteer.length === 0) return null;

  return (
    <section id="recognition" className="relative py-12 sm:py-16">
      <div className="wrap">
        <ChapterHead id="recognition" title="Recognition" kicker="Awards, records and time given back." />

        {awards.length > 0 && (
          <div className="grid gap-6">
            {awards.map((a) => (
              <Reveal key={a.id}>
                <article className="min-w-0 rounded-[2rem] border border-line p-6 sm:p-8">
                  <p className="label mb-4">Registration no.</p>
                  <p
                    className="display outline-text break-all text-[clamp(1.4rem,4.2vw,3.4rem)] leading-[0.95]"
                    aria-label={`Registration number ${a.regNumber}`}
                  >
                    {a.regNumber.replace(/^reg\.?\s*no\.?:?\s*/i, "")}
                  </p>
                  <div className="mt-10 grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-12">
                    <div className="min-w-0">
                      <h3 className="font-display break-words text-2xl font-bold leading-tight sm:text-2xl">{a.title}</h3>
                      <p className="text-muted mt-3 break-words text-sm font-semibold">
                        {a.organization} · <span className="tabular">{a.year}</span>
                      </p>
                    </div>
                    <div className="min-w-0">
                      <p className="break-words text-base text-muted">{a.description}</p>
                      {a.link && (
                        <a href={a.link} target="_blank" rel="noreferrer" className="btn btn-line mt-6">
                          View record <ArrowUpRight size={18} aria-hidden />
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        )}

        {volunteer.length > 0 && (
          <div className="mt-20 sm:mt-28">
            <Reveal>
              <h3 className="display mb-8 text-[clamp(1.24rem,3.72vw,2.79rem)]">Volunteering</h3>
            </Reveal>
            <div className="border-b border-line">
              {volunteer.map((v) => (
                <Reveal key={v.id} y={20}>
                  <article className="grid min-w-0 gap-5 border-t border-line py-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-12 lg:py-10">
                    <div className="min-w-0">
                      <h4 className="font-display break-words text-[clamp(1.2rem,2.88vw,2.32rem)] font-bold leading-[1.05]">
                        {v.link ? (
                          <a href={v.link} target="_blank" rel="noreferrer" className="underline-draw">
                            {v.role}
                          </a>
                        ) : (
                          v.role
                        )}
                      </h4>
                      <p className="text-muted mt-2 break-words text-sm font-semibold">
                        {v.organization} · <span className="tabular">{v.period}</span>
                      </p>
                    </div>
                    {v.highlights.length > 0 && (
                      <ul className="grid min-w-0 gap-2 text-sm text-muted sm:text-base">
                        {v.highlights.map((h, k) => (
                          <li key={k} className="flex min-w-0 gap-3">
                            <span aria-hidden className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                            <span className="min-w-0 break-words">{h}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

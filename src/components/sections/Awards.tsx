import React from 'react';
import { ArrowUpRight, Trophy } from 'lucide-react';
import { usePortfolio } from '../../context/usePortfolio';
import { Volunteering } from './Volunteering';
import { Geo, Reveal, Section, SectionHeading } from '../ui';

export const Awards: React.FC = () => {
  const { data } = usePortfolio();
  return (
    <Section id="recognition">
      <Geo kind="ring" className="-right-24 top-20 hidden h-72 w-72 animate-spin-slow lg:block" />
      <SectionHeading index="06" eyebrow="Recognition" title="Awards &" accent="community" desc="Patents, honours and time given back." />

      <div className="space-y-6">
        {data.awards.map((a, i) => (
          <Reveal key={a.id} delay={i * 0.06}>
            <article className="group relative overflow-hidden rounded-[1.5rem] border border-accent/30 bg-gradient-to-br from-accent/15 via-surface to-accent2/10 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-accent2/60 hover:shadow-[0_25px_60px_-30px_var(--accent-glow)] sm:p-8 lg:p-10">
              <Geo kind="hex" className="-right-8 -top-8 h-40 w-40 transition-transform duration-500 group-hover:rotate-12 sm:h-56 sm:w-56" />
              <Geo kind="diamond" className="bottom-6 right-1/3 hidden h-10 w-10 sm:block" />
              <div className="relative grid min-w-0 gap-6 lg:grid-cols-[auto_1fr] lg:gap-10">
                <div className="clip-hex grid h-20 w-20 place-items-center grad-bg sm:h-24 sm:w-24" aria-hidden="true">
                  <Trophy size={32} />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 font-mono-label text-xs">
                    <span className="rounded-full border border-accent2/50 bg-accent2/10 px-3 py-1 text-accent2 break-all">
                      Reg. {a.regNumber}
                    </span>
                    <span className="text-muted">{a.year}</span>
                  </div>
                  <h3 className="mt-3 break-words text-xl font-bold sm:text-2xl lg:text-3xl">{a.title}</h3>
                  <p className="mt-1 break-words text-sm text-accent2 sm:text-base">{a.organization}</p>
                  <p className="mt-4 max-w-3xl break-words text-sm text-muted sm:text-base">{a.description}</p>
                  {a.link && (
                    <a
                      href={a.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`View ${a.title}`}
                      className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-full border border-line px-5 text-sm font-medium transition-colors hover:border-accent2 hover:text-accent2"
                    >
                      View <ArrowUpRight size={16} aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
            </article>
          </Reveal>
        ))}
      </div>

      <Volunteering />
    </Section>
  );
};

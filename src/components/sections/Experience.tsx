import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, MapPin } from 'lucide-react';
import { usePortfolio } from '../../context/usePortfolio';
import { Section, SectionHeading, Chip, Geo } from '../ui';

export const Experience: React.FC = () => {
  const { data } = usePortfolio();
  const items = data.experience;

  return (
    <Section id="experience">
      <Geo kind="hex" className="-left-10 top-24 h-40 w-40 animate-float-slow" />
      <Geo kind="diamond" className="right-6 bottom-24 h-16 w-16 sm:h-24 sm:w-24" />
      <SectionHeading index="03" eyebrow="Experience" title="Where I've" accent="worked" />

      <ol className="relative" aria-label="Work experience timeline">
        <div className="absolute bottom-0 left-4 top-0 w-px bg-gradient-to-b from-accent via-accent2/60 to-transparent md:left-1/2 md:-translate-x-1/2" aria-hidden="true" />
        {items.map((e, i) => {
          const left = i % 2 === 0;
          return (
            <li key={e.id} className="relative pb-10 pl-12 last:pb-0 md:grid md:grid-cols-2 md:gap-16 md:pl-0 lg:gap-24">
              <span
                className="absolute left-4 top-6 z-10 grid h-4 w-4 -translate-x-1/2 place-items-center md:left-1/2"
                aria-hidden="true"
              >
                <span className="clip-diamond h-4 w-4 bg-gradient-to-br from-accent to-accent2" />
              </span>
              <motion.article
                initial={{ opacity: 0, x: left ? -40 : 40, y: 16 }}
                whileInView={{ opacity: 1, x: 0, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                className={`card min-w-0 p-5 hover:-translate-y-1 sm:p-6 ${left ? 'md:col-start-1' : 'md:col-start-2'}`}
              >
                <span className="inline-flex items-center rounded-full grad-bg px-3 py-1 font-mono-label text-xs font-medium">{e.period}</span>
                <h3 className="mt-3 break-words text-lg font-bold sm:text-xl">{e.role}</h3>
                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                  {e.companyUrl ? (
                    <a
                      href={e.companyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${e.company} website`}
                      className="inline-flex min-h-[44px] items-center gap-1 break-words font-semibold text-accent2 hover:underline"
                    >
                      {e.company}
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </a>
                  ) : (
                    <span className="break-words font-semibold text-accent2">{e.company}</span>
                  )}
                  {e.companyNote && <span className="break-words text-muted">({e.companyNote})</span>}
                </div>
                {e.location && (
                  <div className="flex items-center gap-1.5 text-xs text-muted">
                    <MapPin size={12} aria-hidden="true" />
                    <span className="break-words">{e.location}</span>
                  </div>
                )}
                {e.highlights.length > 0 && (
                  <ul className="mt-4 space-y-2">
                    {e.highlights.map((h, k) => (
                      <li key={k} className="flex gap-3 text-sm leading-relaxed text-muted">
                        <span className="clip-tri mt-1.5 h-2 w-2 shrink-0 rotate-90 bg-accent" aria-hidden="true" />
                        <span className="min-w-0 break-words">{h}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {e.tags.length > 0 && (
                  <ul className="mt-4 flex flex-wrap gap-2" aria-label="Technologies">
                    {e.tags.map((t) => (
                      <li key={t}>
                        <Chip>{t}</Chip>
                      </li>
                    ))}
                  </ul>
                )}
              </motion.article>
            </li>
          );
        })}
      </ol>
    </Section>
  );
};

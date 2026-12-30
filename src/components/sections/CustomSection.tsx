import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { SectionConfig } from '../../types/portfolio';
import { Reveal } from '../motion';
import { ChapterHead } from '../ui';

const safe = (url?: string) => (url && /^(https?:\/\/|mailto:|tel:|\/)/i.test(url.trim()) ? url.trim() : undefined);

const Link: React.FC<{ href?: string; label: string }> = ({ href, label }) => {
  const h = safe(href);
  if (!h) return null;
  return (
    <a href={h} target="_blank" rel="noreferrer" className="btn btn-line mt-4 inline-flex">
      {label} <ArrowUpRight size={16} aria-hidden />
    </a>
  );
};

/** A section the owner added in the admin: plain text, a card grid or a simple list. */
export const CustomSection: React.FC<{ cfg: SectionConfig }> = ({ cfg }) => {
  const items = cfg.items ?? [];
  const layout = cfg.layout ?? 'text';
  return (
    <section id={cfg.id} className="relative py-12 sm:py-16" aria-label={cfg.title}>
      <div className="wrap">
        <ChapterHead id={cfg.id} title={cfg.title} />

        {cfg.body && (
          <Reveal>
            <p className="max-w-3xl whitespace-pre-line break-words text-base leading-relaxed text-muted sm:text-lg">{cfg.body}</p>
          </Reveal>
        )}

        {layout === 'cards' && items.length > 0 && (
          <ul className="m-0 mt-8 grid list-none gap-5 p-0 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((it, i) => (
              <Reveal key={it.id} delay={i * 0.05} className="min-w-0">
                <li className="flex h-full flex-col rounded-2xl border border-line bg-surface p-5 sm:p-6">
                  {safe(it.image) && <img src={safe(it.image)} alt="" loading="lazy" className="mb-4 aspect-video w-full rounded-xl object-cover" />}
                  <h3 className="font-display break-words text-lg font-bold">{it.title}</h3>
                  {it.text && <p className="mt-2 break-words text-[15px] leading-relaxed text-muted">{it.text}</p>}
                  <Link href={it.link} label="Open" />
                </li>
              </Reveal>
            ))}
          </ul>
        )}

        {layout === 'list' && items.length > 0 && (
          <ul className="m-0 mt-8 list-none border-t border-line p-0">
            {items.map((it) => (
              <li key={it.id} className="grid min-w-0 gap-2 border-b border-line py-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] sm:gap-8">
                <h3 className="font-display break-words text-lg font-bold">{it.title}</h3>
                <div className="min-w-0">
                  {it.text && <p className="break-words text-[15px] leading-relaxed text-muted">{it.text}</p>}
                  <Link href={it.link} label="Open" />
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
};

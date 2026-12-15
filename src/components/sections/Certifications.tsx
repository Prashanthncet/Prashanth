import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, BadgeCheck } from 'lucide-react';
import { usePortfolio } from '../../context/usePortfolio';
import { Reveal } from '../ui';

const initials = (s: string) => s.split(/\s+/).filter((w) => /[a-z0-9]/i.test(w)).map((w) => w[0]).join('').slice(0, 2).toUpperCase();

/** Ticket-style credential wallet. */
export const Certifications: React.FC = () => {
  const { data } = usePortfolio();
  if (data.certifications.length === 0) return null;
  return (
    <div className="mt-8 sm:mt-10">
      <Reveal className="mb-6 flex items-end justify-between gap-4">
        <div>
          <p className="font-mono-label text-xs uppercase tracking-[0.14em] text-accent2">Credentials</p>
          <h3 className="mt-2 text-2xl font-bold sm:text-3xl">Certifications</h3>
        </div>
        <span className="grad-bg rounded-full px-3 py-1 font-mono-label text-xs">{data.certifications.length} earned</span>
      </Reveal>
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {data.certifications.map((c, i) => (
          <motion.li
            key={c.id}
            initial={{ opacity: 0, y: 24, rotate: -1.5 }}
            whileInView={{ opacity: 1, y: 0, rotate: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.6, delay: i * 0.07, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ y: -6 }}
            className="group relative flex min-w-0 overflow-hidden rounded-2xl border border-line bg-surface/80 backdrop-blur transition-colors hover:border-accent"
          >
            {/* stub */}
            <div className="relative grid w-20 shrink-0 place-items-center grad-bg sm:w-24">
              {c.image ? (
                <img src={c.image} alt={`${c.title} badge`} width={56} height={64} loading="lazy" className="h-16 w-auto max-w-[3.75rem] object-contain drop-shadow-[0_6px_10px_rgba(0,0,0,0.35)] transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3" />
              ) : (
                <span className="clip-hex grid h-12 w-12 place-items-center bg-white/20 font-display text-lg font-bold">{initials(c.issuer)}</span>
              )}
              <span aria-hidden className="absolute -right-2 top-1/2 h-4 w-4 -translate-y-1/2 rounded-full bg-bg" />
            </div>
            {c.url && (
              <a href={c.url} target="_blank" rel="noopener noreferrer" aria-label={`View credential: ${c.title}`} className="absolute inset-0 z-10 rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent" />
            )}
            <div className="relative min-w-0 flex-1 border-l border-dashed border-line p-4 sm:p-5">
              <span aria-hidden className="pointer-events-none absolute inset-y-0 -left-full w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/10 to-transparent transition-all duration-700 group-hover:left-[120%]" />
              <p className="break-words font-semibold leading-snug">{c.title}</p>
              <p className="mt-1 break-words text-sm text-muted">{c.issuer}</p>
              <div className="mt-3 flex items-center justify-between gap-2">
                <span className="font-mono-label text-xs text-muted">{c.date}</span>
                {c.url ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-accent2">
                    View credential <ArrowUpRight size={13} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-accent2"><BadgeCheck size={14} /> Verified</span>
                )}
              </div>
            </div>
          </motion.li>
        ))}
      </ul>
    </div>
  );
};

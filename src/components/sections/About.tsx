import React, { useEffect, useRef, useState } from 'react';
import { animate, motion, useInView } from 'framer-motion';
import { ArrowUpRight, Briefcase, Mail, MapPin, Phone } from 'lucide-react';
import { githubAccounts } from '../../lib/github';
import { usePortfolio } from '../../context/usePortfolio';
import { Chip, Geo, Github, Linkedin, Reveal, Section, SectionHeading } from '../ui';

/** Counts up the leading number of a value like "50+" or "80%"; leaves other text untouched. */
const Counter: React.FC<{ value: string }> = ({ value }) => {
  const m = value.match(/^(\d+)(.*)$/);
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!m || !inView) return;
    const c = animate(0, parseInt(m[1], 10), { duration: 1.4, ease: 'easeOut', onUpdate: (v) => setN(Math.round(v)) });
    return () => c.stop();
  }, [inView, value]); // eslint-disable-line react-hooks/exhaustive-deps
  return <span ref={ref}>{m ? `${n}${m[2]}` : value}</span>;
};

const levelOf = (s: string): number => {
  const l = s.toLowerCase();
  if (/native|fluent|mother/.test(l)) return 100;
  if (/advanced/.test(l)) return 92;
  if (/proficient/.test(l)) return 78;
  if (/intermediate/.test(l)) return 58;
  if (/basic|beginner/.test(l)) return 35;
  return 70;
};

export const About: React.FC = () => {
  const { data } = usePortfolio();
  const p = data.profile;
  const now = data.experience[0];
  const sentences = p.bio.split(/(?<=\.)\s+/).filter(Boolean);
  const lead = sentences[0] ?? p.bio;
  const rest = sentences.slice(1).join(' ');

  const rows = [
    { Icon: Mail, label: 'Email', value: p.email, href: p.email ? `mailto:${p.email}` : undefined },
    { Icon: Phone, label: 'Phone', value: p.phone, href: p.phone ? `tel:${p.phone.replace(/[^+\d]/g, '')}` : undefined },
    { Icon: Linkedin, label: 'LinkedIn', value: p.linkedinHandle, href: p.linkedinUrl },
    ...githubAccounts(p).map((g, i) => ({ Icon: Github, label: i === 0 ? 'GitHub' : 'GitHub 2', value: g.handle, href: g.url })),
  ].filter((r) => r.value);

  return (
    <Section id="about">
      <Geo kind="ring" className="-right-24 top-16 hidden h-72 w-72 animate-spin-slow lg:block" />
      <SectionHeading index="01" eyebrow="About" title="Who I" accent="am" desc={p.eyebrow} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-8">
        {/* ID card */}
        <Reveal x={-24} y={0} className="min-w-0 lg:sticky lg:top-24 lg:self-start">
          <div className="card relative overflow-hidden">
            <div className="grad-bg relative h-24 sm:h-28">
              <div aria-hidden className="geo-grid absolute inset-0 opacity-40" />
              <Geo kind="tri" className="-right-4 -top-2 h-20 w-20 opacity-60" />
            </div>
            <div className="px-5 pb-6 sm:px-7">
              <div className="-mt-12 flex items-end gap-4">
                <div className="clip-hex relative h-24 w-24 shrink-0 bg-gradient-to-br from-accent to-accent2 p-[3px] sm:h-28 sm:w-28">
                  <div className="clip-hex hero-portrait-bg h-full w-full overflow-hidden">
                    <img
                      src={data.theme.activePortrait === 'bw' ? '/images/prashanth-bw.webp' : '/images/prashanth-hero.webp'}
                      alt={`${p.name} portrait`}
                      width={112}
                      height={112}
                      loading="lazy"
                      className="h-full w-full object-cover object-bottom"
                    />
                  </div>
                </div>
                <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-line bg-surface/80 px-2.5 py-1 font-mono-label text-xs uppercase tracking-wider text-muted">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Available
                </span>
              </div>
              <h3 className="mt-4 break-words text-xl font-bold">{p.name}</h3>
              <p className="mt-1 break-words text-sm text-muted">{p.title}</p>
              <p className="mt-3 flex items-start gap-2 text-sm text-muted"><MapPin size={15} className="mt-0.5 shrink-0 text-accent2" />{p.location}</p>

              <ul className="mt-5 space-y-1 border-t border-line pt-4">
                {rows.map((r) => (
                  <li key={r.label}>
                    <a href={r.href} target={r.href?.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer"
                      className="group flex min-h-11 items-center gap-3 rounded-lg px-1 text-sm transition hover:bg-accent/10">
                      <r.Icon size={16} className="shrink-0 text-accent2" />
                      <span className="min-w-0 flex-1 break-all">{r.value}</span>
                      <ArrowUpRight size={14} className="shrink-0 opacity-0 transition group-hover:opacity-100" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Reveal>

        {/* Story */}
        <div className="min-w-0 space-y-6">
          <Reveal x={24} y={0}>
            <div className="card relative overflow-hidden p-6 sm:p-8">
              <div aria-hidden className="dots absolute inset-0 opacity-40" />
              <Geo kind="hex" className="-right-8 -top-8 h-32 w-32 animate-float" />
              <span aria-hidden className="relative font-display text-5xl leading-none text-accent/40">“</span>
              <p className="relative -mt-4 break-words font-display text-lg font-semibold leading-snug sm:text-xl lg:text-2xl">{lead}</p>
              {rest && <p className="relative mt-4 break-words text-sm leading-relaxed text-muted sm:text-base">{rest}</p>}
              {p.subtitle && <p className="relative mt-4 border-l-2 border-accent pl-4 text-sm text-ink/80">{p.subtitle}</p>}
            </div>
          </Reveal>

          {/* counters */}
          <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-3">
            {p.heroStats.map((s, i) => (
              <Reveal key={s.id} delay={i * 0.08} className="min-w-0">
                <div className="card group relative h-full overflow-hidden p-5 hover:-translate-y-1">
                  <Geo kind="diamond" className="-right-3 -top-3 h-10 w-10 transition-transform duration-500 group-hover:rotate-90" />
                  <p className={`grad-text break-words font-display font-bold ${s.value.length > 8 ? 'text-base sm:text-lg' : 'text-2xl sm:text-3xl'}`}><Counter value={s.value} /></p>
                  <p className="mt-1 break-words text-xs text-muted">{s.label}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {now && (
              <Reveal className="min-w-0">
                <div className="card relative h-full overflow-hidden p-5 sm:p-6">
                  <p className="flex items-center gap-2 font-mono-label text-xs uppercase tracking-widest text-accent2"><Briefcase size={14} /> Currently</p>
                  <p className="mt-3 break-words font-semibold leading-snug">{now.role}</p>
                  <p className="mt-1 break-words text-sm text-muted">{now.company} · {now.period}</p>
                </div>
              </Reveal>
            )}
            <Reveal delay={0.08} className="min-w-0">
              <div className="card h-full p-5 sm:p-6">
                <p className="font-mono-label text-xs uppercase tracking-widest text-accent2">Languages</p>
                <ul className="mt-3 space-y-3">
                  {data.languages.map((l) => (
                    <li key={l}>
                      <div className="flex justify-between gap-2 text-sm"><span className="break-words">{l.replace(/\s*\(.*\)/, '')}</span><span className="shrink-0 text-xs text-muted">{l.match(/\((.*)\)/)?.[1] ?? ''}</span></div>
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-line">
                        <motion.div className="h-full rounded-full grad-bg" initial={{ width: 0 }} whileInView={{ width: `${levelOf(l)}%` }} viewport={{ once: true }} transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }} />
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>

          {data.interests.length > 0 && (
            <Reveal>
              <div className="flex flex-wrap items-center gap-2">
                <span className="mr-1 font-mono-label text-xs uppercase tracking-widest text-muted">Beyond code</span>
                {data.interests.map((i) => <Chip key={i}>{i}</Chip>)}
              </div>
            </Reveal>
          )}
        </div>
      </div>
    </Section>
  );
};

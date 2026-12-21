import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUp, ArrowUpRight, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { githubAccounts } from '../../lib/github';
import { usePortfolio } from '../../context/usePortfolio';
import { Chip, Geo, Github, Linkedin } from '../ui';
import { NAV_ITEMS } from './navItems';
import { pathForId } from '../../lib/seo';
import { goToSection } from '../../lib/useSectionRoutes';

const useClock = () => {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(t);
  }, []);
  return now.toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
};

export const Footer: React.FC = () => {
  const { data } = usePortfolio();
  const { profile } = data;
  const time = useClock();
  const [year] = useState(() => new Date().getFullYear());
  const go = (id: string) => goToSection(id);
  const social = 'grid h-11 w-11 place-items-center rounded-xl border border-line text-muted transition hover:-translate-y-1 hover:border-accent hover:text-accent2';

  const latest = data.projects[0];
  const blurb = profile.bio.split('. ')[0].replace(/\.$/, '') + '.';
  const col = 'font-mono-label text-xs uppercase tracking-widest text-muted';
  const link = 'group flex min-h-10 items-center gap-2 text-sm text-muted transition hover:text-ink';

  return (
    <footer className="relative overflow-hidden border-t border-line bg-surface/40">
      <Geo kind="ring" className="-left-20 top-10 h-60 w-60 animate-spin-slow" />
      <Geo kind="hex" className="right-10 top-8 hidden h-24 w-24 animate-float sm:block" />
      <Geo kind="tri" className="bottom-24 right-[6%] hidden h-20 w-20 animate-float-slow lg:block" />

      <div className="relative mx-auto w-full max-w-7xl px-4 pt-12 sm:px-6 sm:pt-16 lg:px-10">
        <motion.p
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          aria-label={profile.name}
          className="footer-name select-none break-words text-center font-display font-bold tracking-tight"
        >
          {Array.from(profile.name).map((ch, i) => (
            <span key={i} aria-hidden className="footer-letter">{ch}</span>
          ))}
        </motion.p>
        <p className="mt-3 text-center font-mono-label text-xs uppercase tracking-[0.18em] text-muted">{profile.title}</p>

        {/* stats */}
        <div className="footer-stats mt-10">
          {profile.heroStats.map((st) => (
            <div key={st.id} className="bg-surface/80 p-4 text-center">
              <p className="break-words font-display text-xl font-bold grad-text sm:text-2xl">{st.value}</p>
              <p className="mt-1 text-xs text-muted">{st.label}</p>
            </div>
          ))}
        </div>

        <div className="footer-grid mt-10 border-t border-line pt-10">
          {/* about + status */}
          <div className="min-w-0">
            <p className="font-display text-lg font-semibold">About</p>
            <p className="mt-2 max-w-md break-words text-sm leading-relaxed text-muted">{blurb}</p>
            {profile.availabilityText && (
              <span className="mt-4 inline-flex max-w-full items-center gap-2 rounded-full border border-accent2/40 bg-accent2/10 px-3 py-1.5 text-xs text-accent2">
                <span className="relative flex h-2 w-2 shrink-0"><span className="absolute inset-0 animate-pulse-ring rounded-full bg-accent2" /><span className="relative h-2 w-2 rounded-full bg-accent2" /></span>
                <span className="break-words">{profile.availabilityText}</span>
              </span>
            )}
            <div className="mt-4 flex gap-2">
              {githubAccounts(profile).map((g) => (
                <a key={g.url} href={g.url} target="_blank" rel="noreferrer" aria-label={`GitHub: ${g.handle}`} title={g.handle} className={social}><Github size={18} /></a>
              ))}
              <a href={profile.linkedinUrl} target="_blank" rel="noreferrer" aria-label="LinkedIn" className={social}><Linkedin size={18} /></a>
              <a href={`mailto:${profile.email}`} aria-label="Email" className={social}><Mail size={18} /></a>
            </div>
          </div>

          {/* explore */}
          <nav aria-label="Footer" className="min-w-0">
            <p className={col}>Explore</p>
            <ul className="mt-3 grid grid-cols-2 gap-x-4 md:grid-cols-1">
              {NAV_ITEMS.map((n) => (
                <li key={n.id}>
                  <a href={pathForId(n.id)} onClick={(e) => { e.preventDefault(); go(n.id); }} className={link}>
                    <span className="h-px w-3 bg-line transition-all group-hover:w-5 group-hover:bg-accent" /> {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* stack + latest */}
          <div className="min-w-0">
            <p className={col}>Tech stack</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {profile.orbitBadges.map((b) => <Chip key={b}>{b}</Chip>)}
            </div>
            {latest && (
              <>
                <p className={`${col} mt-6`}>Featured project</p>
                <button onClick={() => go('projects')} className="group mt-3 block w-full rounded-xl border border-line bg-bg/50 p-4 text-left transition hover:-translate-y-0.5 hover:border-accent">
                  <span className="flex items-start justify-between gap-2">
                    <span className="break-words text-sm font-semibold leading-snug">{latest.title}</span>
                    <ArrowUpRight size={16} className="shrink-0 text-accent2 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                  <span className="mt-1 block font-mono-label text-xs uppercase tracking-wider text-muted">{latest.category}</span>
                </button>
              </>
            )}
          </div>

          {/* contact + clock */}
          <div className="min-w-0">
            <p className={col}>Reach me</p>
            <ul className="mt-3 space-y-1">
              <li><a href={`mailto:${profile.email}`} className={`${link} break-all`}><Mail size={15} className="shrink-0 text-accent2" /> {profile.email}</a></li>
              <li><a href={`tel:${profile.phone.replace(/[^+\d]/g, '')}`} className={link}><Phone size={15} className="shrink-0 text-accent2" /> {profile.phone}</a></li>
              <li className="flex items-start gap-2 py-2 text-sm text-muted"><MapPin size={15} className="mt-0.5 shrink-0 text-accent2" /> {profile.location}</li>
            </ul>
            <div className="mt-4 flex items-center gap-3">
              <div className="rounded-xl border border-line bg-bg/60 px-4 py-3">
                <p className="flex items-center gap-1.5 font-mono-label text-xs uppercase tracking-widest text-muted"><Clock size={12} className="text-accent2" /> Bangalore</p>
                <p className="mt-1 font-mono-label text-lg font-semibold tabular-nums">{time}</p>
              </div>
              <button onClick={() => go('home')} aria-label="Back to top" className="group grid h-12 w-12 place-items-center rounded-xl grad-bg shadow-lg shadow-accent/25 transition hover:-translate-y-1">
                <ArrowUp size={20} className="transition-transform group-hover:-translate-y-0.5" />
              </button>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-line py-5 text-center text-xs text-muted sm:flex-row sm:text-left">
          <p>© {year} {profile.name}. All rights reserved.</p>
          <p className="font-mono-label">Designed &amp; built in Bangalore, India <span className="text-accent">◆</span></p>
        </div>
      </div>
    </footer>
  );
};

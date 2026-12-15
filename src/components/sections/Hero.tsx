import React from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, Mail, MapPin } from 'lucide-react';
import { githubAccounts } from '../../lib/github';
import { usePortfolio } from '../../context/usePortfolio';
import { Geo, Github, Linkedin } from '../ui';

const portraitFor = (p: 'hero' | 'bw') =>
  p === 'bw' ? '/images/prashanth-bw.webp' : '/images/prashanth-hero.webp';

export const HeroSection: React.FC = () => {
  const { data } = usePortfolio();
  const { profile, theme } = data;
  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  const ease = [0.22, 1, 0.36, 1] as const;
  const item = (i: number) => ({
    initial: { opacity: 0, y: 30 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.8, delay: 0.1 + i * 0.1, ease },
  });
  const social =
    'grid h-11 w-11 place-items-center rounded-xl border border-line text-muted transition hover:-translate-y-0.5 hover:border-accent hover:text-ink';

  return (
    <section id="home" className="relative flex min-h-dvh items-center overflow-hidden pb-10 pt-24 sm:pt-28">
      <div className="mx-auto grid w-full max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[1.2fr_1fr] lg:gap-8 lg:px-10">
        <div className="min-w-0">
          <motion.div {...item(0)} className="inline-flex max-w-full items-center gap-2 rounded-full border border-line bg-surface/60 py-1.5 pl-2 pr-4 backdrop-blur">
            {theme.showAvailabilityBadge && (
              <span className="relative grid h-3 w-3 place-items-center">
                <span className="absolute h-3 w-3 animate-pulse-ring rounded-full bg-emerald-400" />
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
              </span>
            )}
            <span className="truncate font-mono-label text-xs uppercase tracking-wider text-muted">
              {profile.eyebrow}
            </span>
          </motion.div>

          <motion.h1 {...item(1)} className="mt-6 text-[2.1rem] font-bold leading-[1.08] min-[400px]:text-4xl sm:text-5xl xl:text-6xl">
            Hi, I'm <span className="grad-text">{profile.name}</span>
          </motion.h1>
          <motion.p {...item(2)} className="mt-3 font-display text-base font-medium text-ink/90 sm:text-xl">
            {profile.title}
          </motion.p>
          <motion.p {...item(3)} className="mt-4 max-w-xl text-sm text-muted sm:text-base">
            {profile.subtitle}
          </motion.p>

          <motion.div {...item(4)} className="mt-8 flex flex-wrap items-center gap-3">
            <button onClick={() => go('projects')} className="grad-bg group inline-flex min-h-12 items-center gap-2 rounded-xl px-6 font-semibold shadow-lg shadow-accent/25 transition hover:-translate-y-0.5 hover:shadow-accent/40">
              View my work <ArrowDown size={16} className="transition group-hover:translate-y-0.5" />
            </button>
            <button onClick={() => go('contact')} className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-line px-6 font-semibold transition hover:-translate-y-0.5 hover:border-accent">
              <Mail size={16} /> Contact
            </button>
            {githubAccounts(profile).map((g) => (
              <a key={g.url} href={g.url} target="_blank" rel="noreferrer" className={social} aria-label={`GitHub: ${g.handle}`} title={g.handle}><Github size={18} /></a>
            ))}
            <a href={profile.linkedinUrl} target="_blank" rel="noreferrer" className={social} aria-label="LinkedIn"><Linkedin size={18} /></a>
          </motion.div>

          <motion.div {...item(5)} className="mt-6 flex items-center gap-2 text-sm text-muted">
            <MapPin size={14} className="shrink-0 text-accent2" /> <span className="min-w-0 break-words">{profile.location}</span>
          </motion.div>

          <motion.dl {...item(6)} className="mt-10 grid max-w-2xl grid-cols-1 gap-px overflow-hidden rounded-2xl border border-line bg-line min-[480px]:grid-cols-3">
            {profile.heroStats.map((s) => (
              <div key={s.id} className="bg-surface/80 p-4 backdrop-blur">
                <dt className="sr-only">{s.label}</dt>
                <dd className={`break-words font-display font-bold grad-text ${s.value.length > 8 ? 'text-base sm:text-lg' : 'text-xl sm:text-2xl'}`}>{s.value}</dd>
                <p className="mt-1 text-xs text-muted">{s.label}</p>
              </div>
            ))}
          </motion.dl>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9, rotate: -4 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ duration: 1, delay: 0.3, ease }}
          className="relative mx-auto aspect-square w-full max-w-[18rem] min-[400px]:max-w-sm lg:max-w-md"
        >
          <div className="absolute inset-[-6%] animate-spin-slow rounded-full border border-dashed border-accent/40" />
          <div className="absolute inset-[-14%] animate-spin-slow rounded-full border border-line [animation-direction:reverse]" />
          <Geo kind="hex" className="-left-4 top-6 h-16 w-16 animate-float sm:h-20 sm:w-20" />
          <Geo kind="diamond" className="-right-2 bottom-10 h-12 w-12 animate-float-slow" />
          <div className="grad-bg clip-hex absolute inset-0 opacity-90" />
          <div className="clip-hex absolute inset-[3px] overflow-hidden hero-portrait-bg">
            <div aria-hidden className="geo-grid absolute inset-0 opacity-70" />
            <div aria-hidden className="absolute left-1/2 top-[58%] aspect-square w-[78%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-accent/40 to-accent2/20 blur-2xl" />
            <img
              src={portraitFor(theme.activePortrait)}
              alt={`${profile.name} portrait`}
              className="relative h-full w-full object-cover object-bottom"
              width={880}
              height={880}
              fetchPriority="high"
              decoding="async"
              loading="eager"
            />
          </div>
          <div className="absolute -bottom-3 left-1/2 w-max max-w-[90%] -translate-x-1/2 truncate rounded-full border border-line bg-surface/90 px-4 py-2 text-center font-mono-label text-xs backdrop-blur">
            {profile.orbitBadges.slice(0, 3).join(' · ')}
          </div>
        </motion.div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 hidden overflow-hidden border-t border-line bg-bg/60 py-3 backdrop-blur md:block">
        <div className="flex w-max animate-marquee gap-10 font-mono-label text-xs uppercase tracking-widest text-muted">
          {[...profile.orbitBadges, ...profile.orbitBadges, ...profile.orbitBadges, ...profile.orbitBadges].map((b, i) => (
            <span key={i} className="flex items-center gap-10">{b}<span className="text-accent">◆</span></span>
          ))}
        </div>
      </div>
    </section>
  );
};

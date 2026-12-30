import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion';
import { ArrowDown, MapPin } from 'lucide-react';
import { usePortfolio } from '../../context/usePortfolio';
import { goToSection } from '../../lib/useSectionRoutes';
import { githubAccounts } from '../../lib/github';
import { Magnetic, Marquee } from '../motion';
import { EASE_OUT } from '../motion/utils';
import { Github, Linkedin } from '../ui';

const ROLES = ['MERN Stack Developer', 'AI & NLP Engineer', 'Technical Trainer'];

const portraitFor = (p: 'hero' | 'bw') => (p === 'bw' ? '/images/prashanth-bw.webp' : '/images/prashanth-hero.webp');

export const Hero: React.FC = () => {
  const { data } = usePortfolio();
  const { profile, theme } = data;
  const [role, setRole] = useState(0);
  const [time, setTime] = useState('');
  useEffect(() => {
    const t = window.setInterval(() => setRole((r) => (r + 1) % ROLES.length), 2600);
    const tick = () => setTime(new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' }));
    tick();
    const c = window.setInterval(tick, 30000);
    return () => { window.clearInterval(t); window.clearInterval(c); };
  }, []);

  // pointer parallax + scroll parallax
  const mx = useSpring(useMotionValue(0), { stiffness: 80, damping: 18 });
  const my = useSpring(useMotionValue(0), { stiffness: 80, damping: 18 });
  const { scrollYProgress } = useScroll();
  const textY = useTransform(scrollYProgress, [0, 0.2], [0, -90]);
  const portraitY = useTransform(scrollYProgress, [0, 0.2], [0, 60]);
  const px = useTransform(mx, (v) => v * -24);
  const py = useTransform(my, (v) => v * -14);
  const tx = useTransform(mx, (v) => v * 16);

  const [first, ...rest] = profile.name.split(' ');
  const initial = rest.join(' ');
  const rise = (d: number) => ({ initial: { y: '105%' }, animate: { y: 0 }, transition: { duration: 1, delay: 1.9 + d, ease: EASE_OUT } });
  const fade = (d: number) => ({ initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.8, delay: 2 + d, ease: EASE_OUT } });

  return (
    <section
      id="home"
      className="relative flex min-h-[100svh] flex-col overflow-hidden pt-20"
      onPointerMove={(e) => {
        mx.set(e.clientX / window.innerWidth - 0.5);
        my.set(e.clientY / window.innerHeight - 0.5);
      }}
    >
      {/* flat accent disc behind the portrait */}
      <motion.div
        aria-hidden
        style={{ x: px, y: py }}
        className="absolute bottom-[8%] right-[-12%] hidden aspect-square w-[78vw] rounded-full bg-accent sm:right-[4%] sm:block sm:w-[46vw] lg:right-[8%] lg:w-[38vw] lg:max-w-[40rem]"
      />

      <div className="wrap relative z-10 flex flex-1 flex-col">
        <motion.div {...fade(0)} className="flex flex-wrap items-center justify-between gap-3 text-sm font-semibold">
          <span className="inline-flex items-center gap-2"><MapPin size={15} aria-hidden /> {profile.location.split(',').slice(0, 2).join(',')}</span>
          <span className="tabular text-muted">{time} IST</span>
        </motion.div>

        {/* giant name — sits behind the portrait */}
        <motion.h1 style={{ y: textY, x: tx }} className="display relative z-0 mt-6 select-none text-[clamp(2.3rem,7.4vw,7rem)] leading-[0.84] sm:mt-10" aria-label={profile.name}>
          <span className="block overflow-hidden pb-[0.06em]"><motion.span className="block" {...rise(0)}>{first}</motion.span></span>
          <span className="block overflow-hidden pb-[0.06em]"><motion.span className="block text-accent" {...rise(0.12)}>{initial}.</motion.span></span>
        </motion.h1>

        {/* portrait overlaps the name */}
        <motion.div
          style={{ y: portraitY }}
          initial={{ opacity: 0, y: 80 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.1, delay: 2.1, ease: EASE_OUT }}
          className="pointer-events-none relative z-[5] mx-auto mt-4 w-[74vw] max-w-[24rem] sm:absolute sm:bottom-0 sm:right-[6%] sm:mx-0 sm:mt-0 sm:w-[42vw] sm:max-w-[34rem] lg:right-[10%] lg:w-[34vw]"
        >
          <div aria-hidden className="absolute inset-x-[-4%] bottom-0 aspect-square rounded-full bg-accent sm:hidden" />
          <img
            src={portraitFor(theme.activePortrait)}
            alt={`${profile.name}, ${profile.title}`}
            width={880}
            height={1100}
            fetchPriority="high"
            className="relative h-auto w-full object-contain object-bottom drop-shadow-[0_30px_40px_rgba(0,0,0,0.35)]"
          />
        </motion.div>

        {/* rotating badge */}
        <motion.div {...fade(0.5)} className="absolute right-[4%] top-[34%] z-[6] hidden h-36 w-36 sm:block lg:right-[3%] lg:h-44 lg:w-44" aria-hidden>
          <svg viewBox="0 0 200 200" className="h-full w-full animate-spin-slow">
            <defs><path id="circ" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" /></defs>
            <text className="fill-ink" style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 17, letterSpacing: '0.2em' }}>
              <textPath href="#circ">MERN • AI • NLP • TRAINER • BANGALORE •</textPath>
            </text>
          </svg>
          <span className="absolute inset-0 grid place-items-center text-xl font-black text-accent">✦</span>
        </motion.div>

        <div className="relative z-10 mt-auto grid gap-8 pb-12 pt-8 lg:grid-cols-[minmax(0,28rem)_1fr] lg:items-end">
          <div>
            <motion.div {...fade(0.2)} className="h-9 overflow-hidden text-lg font-bold sm:text-xl">
              <AnimatePresence mode="wait">
                <motion.div key={role} initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -30, opacity: 0 }} transition={{ duration: 0.45 }}>
                  — {ROLES[role]}
                </motion.div>
              </AnimatePresence>
            </motion.div>
            <motion.p {...fade(0.3)} className="mt-3 max-w-md text-[15px] text-muted">{profile.subtitle}</motion.p>
            <motion.div {...fade(0.4)} className="mt-6 flex flex-wrap items-center gap-3">
              <Magnetic><button className="btn btn-solid" onClick={() => goToSection('projects')} data-cursor="Go">View projects <ArrowDown size={16} /></button></Magnetic>
              <Magnetic><button className="btn btn-line" onClick={() => goToSection('contact')}>Let’s talk</button></Magnetic>
            </motion.div>
            <motion.div {...fade(0.5)} className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-semibold">
              {githubAccounts(profile).map((g) => (
                <a key={g.url} href={g.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-muted transition-colors hover:text-ink"><Github size={16} /> {g.handle}</a>
              ))}
              <a href={profile.linkedinUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-muted transition-colors hover:text-ink"><Linkedin size={16} /> LinkedIn</a>
            </motion.div>
            <motion.dl {...fade(0.5)} className="mt-8 grid max-w-xl grid-cols-3 sm:grid-cols-[auto_auto_1fr] gap-x-6 gap-y-2 border-t border-line pt-5">
            {profile.heroStats.map((s) => (
              <div key={s.id} className="min-w-0">
                <dt className="label">{s.label}</dt>
                <dd className="display mt-1 text-[clamp(0.88rem,1.6vw,1.36rem)] leading-none [overflow-wrap:anywhere] sm:whitespace-nowrap">{s.value}</dd>
              </div>
            ))}
          </motion.dl>
          </div>

        </div>
      </div>

      {/* tilted ticker band */}
      <div className="relative z-10 -mb-3 -rotate-[1.6deg] border-y border-ink bg-ink py-3 text-bg">
        <Marquee>
          {[...profile.orbitBadges, 'TypeScript', 'NLP', 'Deep Learning', 'Azure'].map((t) => (
            <span key={t} className="display mx-6 inline-flex items-center gap-6 text-xl sm:text-2xl">
              {t} <span className="text-accent" aria-hidden>✦</span>
            </span>
          ))}
        </Marquee>
      </div>
    </section>
  );
};

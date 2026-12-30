import React, { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { usePortfolio } from '../../context/usePortfolio';
import type { ProjectItem } from '../../types/portfolio';
import { Reveal } from '../motion';
import { useMedia } from '../motion/utils';
import { ChapterHead, Chip } from '../ui';

type Tone = 'accent' | 'surface' | 'raised';
const toneOf = (i: number): Tone => (i === 0 ? 'accent' : i % 2 === 1 ? 'surface' : 'raised');
const TONE_CLASS: Record<Tone, string> = {
  accent: 'bg-accent text-on-accent',
  surface: 'bg-surface text-ink',
  raised: 'bg-raised text-ink',
};
// `.label` colours are unlayered CSS and beat utilities, so the on-accent muted tone is applied inline.
const ON_ACCENT_MUTED: React.CSSProperties = { color: 'color-mix(in srgb, var(--accent-ink) 70%, transparent)' };
const OUTLINE_ON_ACCENT: React.CSSProperties = { color: 'transparent', WebkitTextStroke: '1.5px currentColor' };

const Fact: React.FC<{ label: string; muted?: React.CSSProperties; children: React.ReactNode }> = ({ label, muted, children }) => (
  <div className="grid min-w-0 grid-cols-[4.75rem_minmax(0,1fr)] items-baseline gap-3">
    <dt className="label" style={muted}>{label}</dt>
    <dd className="m-0 min-w-0 break-words font-semibold">{children}</dd>
  </div>
);

const pad = (n: number) => String(n).padStart(2, '0');

const ProjectCard: React.FC<{ p: ProjectItem; i: number; pinned: boolean }> = ({ p, i, pinned }) => {
  const tone = toneOf(i);
  const onAccent = tone === 'accent';
  const highlights = p.highlights.slice(0, 4);
  const host = p.liveUrl ? p.liveUrl.replace(/^https?:\/\//, '').replace(/\/$/, '') : '';
  return (
    <article
      className={`relative flex min-w-0 flex-col gap-6 overflow-hidden rounded-[2rem] p-6 sm:flex-row sm:gap-10 sm:p-8 ${TONE_CLASS[tone]} ${
        pinned ? 'max-h-[min(34rem,calc(100svh-9rem))] w-[min(78vw,64rem)] shrink-0 [@media(max-height:760px)]:p-5 [@media(max-height:760px)]:gap-6' : 'w-full'
      }`}
    >
      {/* left: index + project facts */}
      <div className="flex min-w-0 flex-col gap-4 sm:w-[32%] sm:shrink-0 [@media(max-height:760px)]:gap-2.5">
        <span
          aria-hidden
          className={`display text-[clamp(2.2rem,4.4vw,3.6rem)] leading-none [@media(max-height:760px)]:text-3xl ${onAccent ? '' : 'outline-text'}`}
          style={onAccent ? OUTLINE_ON_ACCENT : undefined}
        >
          {pad(i + 1)}
        </span>

        <dl className="m-0 grid gap-3 text-sm [@media(max-height:760px)]:gap-1.5 [@media(max-height:760px)]:text-[13px]">
          <Fact label="Category" muted={onAccent ? ON_ACCENT_MUTED : undefined}>{p.category}</Fact>
          <Fact label="Timeline" muted={onAccent ? ON_ACCENT_MUTED : undefined}>{p.period}</Fact>
          {p.metricBadge && (
            <Fact label="Outcome" muted={onAccent ? ON_ACCENT_MUTED : undefined}>
              <span className={`inline-block max-w-full break-words rounded-full px-3 py-1 text-xs font-bold ${onAccent ? 'bg-ink text-bg' : 'bg-accent text-on-accent'}`}>
                {p.metricBadge}
              </span>
            </Fact>
          )}
          {host && !p.metricBadge.toLowerCase().includes(host.toLowerCase()) && (
            <Fact label="Live site" muted={onAccent ? ON_ACCENT_MUTED : undefined}>
              <span className="break-all">{host}</span>
            </Fact>
          )}
        </dl>

        {p.tech.length > 0 && (
          <div className="min-w-0">
            <p className="label mb-2" style={onAccent ? ON_ACCENT_MUTED : undefined}>Built with</p>
            <div className="flex flex-wrap gap-1.5">
              {p.tech.map((t) =>
                onAccent ? (
                  <span key={t} className="inline-flex items-center rounded-full border border-current/40 px-2.5 py-1 text-xs font-semibold">
                    {t}
                  </span>
                ) : (
                  <Chip key={t}>{t}</Chip>
                ),
              )}
            </div>
          </div>
        )}
      </div>

      {/* right: what it is + what was built */}
      <div className="flex min-w-0 flex-1 flex-col gap-4 [@media(max-height:760px)]:gap-2.5">
        <h3 className="font-display break-words text-xl font-bold leading-[1.1] sm:text-2xl [@media(max-height:760px)]:sm:text-xl">{p.title}</h3>
        <p className={`break-words text-[15px] leading-relaxed [@media(max-height:760px)]:text-[13px] [@media(max-height:760px)]:leading-snug ${onAccent ? '' : 'text-muted'}`} style={onAccent ? { opacity: 0.85 } : undefined}>
          {p.summary}
        </p>
        {highlights.length > 0 && (
          <div className="min-w-0">
            <p className="label mb-2" style={onAccent ? ON_ACCENT_MUTED : undefined}>What I built</p>
            <ul className="m-0 grid list-none gap-2.5 p-0 text-[15px] leading-snug [@media(max-height:760px)]:gap-1.5 [@media(max-height:760px)]:text-[13px]">
              {highlights.map((h, k) => (
                <li key={k} className="flex min-w-0 gap-3 border-t border-current/15 pt-2.5 [@media(max-height:760px)]:pt-1.5">
                  <span aria-hidden className="mt-[0.5em] h-1.5 w-1.5 shrink-0 rounded-full bg-current" />
                  <span className="min-w-0 break-words">{h}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {p.liveUrl && (
          <div className="mt-auto pt-2 [@media(max-height:760px)]:pt-0">
            <a
              href={p.liveUrl}
              target="_blank"
              rel="noreferrer"
              aria-label={`${p.title} — view live`}
              className={`btn [@media(max-height:760px)]:min-h-10 ${onAccent ? 'bg-ink text-bg hover:opacity-85' : 'btn-solid'}`}
            >
              Visit live site <ArrowUpRight size={18} aria-hidden />
            </a>
          </div>
        )}
      </div>
    </article>
  );
};

const Reel: React.FC<{ items: ProjectItem[] }> = ({ items }) => {
  const n = items.length;
  const outer = useRef<HTMLDivElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const dist = useMotionValue(0);
  const [current, setCurrent] = useState(0);
  const { scrollYProgress } = useScroll({ target: outer, offset: ['start start', 'end end'] });
  const x = useTransform([scrollYProgress, dist], ([p, d]: number[]) => -p * d);

  useEffect(() => {
    const measure = () => {
      if (!view.current || !track.current) return;
      dist.set(Math.max(0, track.current.scrollWidth - view.current.clientWidth));
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (view.current) ro.observe(view.current);
    if (track.current) ro.observe(track.current);
    return () => ro.disconnect();
  }, [dist, n]);

  useMotionValueEvent(scrollYProgress, 'change', (v) => setCurrent(Math.min(n - 1, Math.max(0, Math.round(v * (n - 1))))));

  return (
    <div ref={outer} style={{ height: `${n * 60 + 40}vh` }}>
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center gap-6 overflow-hidden pt-16">
        <div ref={view} className="w-full overflow-hidden">
          <motion.div ref={track} style={{ x }} className="flex w-max gap-6 px-[clamp(1.1rem,4vw,3.5rem)] will-change-transform">
            {items.map((p, i) => (
              <ProjectCard key={p.id} p={p} i={i} pinned />
            ))}
          </motion.div>
        </div>
        <div className="wrap flex items-center gap-5">
          <span className="font-display tabular text-lg font-bold" aria-label={`Project ${current + 1} of ${n}`}>
            {pad(current + 1)} / {pad(n)}
          </span>
          <div className="relative h-[3px] min-w-0 flex-1 bg-line" aria-hidden>
            <motion.div style={{ scaleX: scrollYProgress }} className="absolute inset-0 origin-left bg-accent" />
          </div>
        </div>
      </div>
    </div>
  );
};

export const Projects: React.FC = () => {
  const { data } = usePortfolio();
  const items = data.projects;
  const wide = useMedia('(min-width: 1024px)');
  const reduce = useReducedMotion();
  const grid = data.sections.find((x) => x.id === 'projects')?.layout === 'grid';
  const pinned = wide && !reduce && items.length > 0 && !grid;

  return (
    <section id="projects" className="relative py-12 sm:py-16">
      <div className="wrap">
        <ChapterHead id="projects" title="Projects" />
      </div>
      {pinned ? (
        <Reel items={items} />
      ) : (
        <div className={`wrap grid min-w-0 gap-6 ${grid ? 'lg:grid-cols-2' : ''}`}>
          {items.map((p, i) => (
            <Reveal key={p.id}>
              <ProjectCard p={p} i={i} pinned={false} />
            </Reveal>
          ))}
        </div>
      )}
    </section>
  );
};

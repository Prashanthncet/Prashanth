import { ArrowDownRight, Mail, MapPin } from 'lucide-react';
import { usePortfolio } from '../context/usePortfolio';
import { githubAccounts } from '../lib/github';
import { Github, Linkedin } from '../components/ui';

export function HeroSection() {
  const { data } = usePortfolio();
  const { profile, theme } = data;
  const portrait =
    theme.activePortrait === 'bw'
      ? '/images/prashanth-bw.webp'
      : '/images/prashanth-hero.webp';

  const jump = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

  return (
    <section
      id="home"
      className="relative flex min-h-dvh items-center pb-16 pt-28 sm:pt-32"
    >
      <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-[1.25fr_0.9fr]">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-medium text-[var(--emerald)]">
            <span className="h-2 w-2 rounded-full bg-[var(--emerald)]" />
            <span>{profile.availabilityText}</span>
          </div>

          <h1 className="mt-6 font-display text-4xl font-semibold leading-[1.06] text-[var(--ink)] sm:text-6xl">
            Prashanth B
            <span className="mt-2 block text-2xl font-medium text-[var(--ink-soft)] sm:text-3xl">
              {profile.title}
            </span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--ink-muted)]">
            {profile.bio}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => jump('projects')}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-[var(--primary)] px-6 text-sm font-semibold text-white transition hover:opacity-90"
            >
              Explore 8 Projects <ArrowDownRight size={16} />
            </button>
            <button
              type="button"
              onClick={() => jump('contact')}
              className="inline-flex h-11 items-center gap-2 rounded-full border border-[var(--rule)] bg-[var(--chip-bg)] px-6 text-sm font-semibold text-[var(--ink)] backdrop-blur transition hover:border-[var(--primary)]"
            >
              <Mail size={15} /> Contact
            </button>
            {githubAccounts(profile).map((g) => (
              <a
                key={g.url}
                href={g.url}
                target="_blank"
                rel="noreferrer"
                aria-label={`GitHub ${g.handle}`}
                title={g.handle}
                className="grid h-11 w-11 place-items-center rounded-full border border-[var(--rule)] bg-[var(--chip-bg)] text-[var(--ink-muted)] transition hover:border-[var(--primary)] hover:text-[var(--ink)]"
              >
                <Github size={17} />
              </a>
            ))}
            <a
              href={profile.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              className="grid h-11 w-11 place-items-center rounded-full border border-[var(--rule)] bg-[var(--chip-bg)] text-[var(--ink-muted)] transition hover:border-[var(--cobalt)] hover:text-[var(--ink)]"
            >
              <Linkedin size={17} />
            </a>
          </div>

          <p className="mt-5 flex items-center gap-1.5 text-xs text-[var(--ink-muted)]">
            <MapPin size={13} className="text-[var(--emerald)]" />
            {profile.location}
          </p>

          <dl className="mt-8 grid max-w-xl grid-cols-1 gap-3 sm:grid-cols-3">
            {profile.heroStats.map((s) => (
              <div key={s.id} className="bento-card rounded-2xl p-4">
                <dt className="text-[11px] font-medium text-[var(--ink-muted)]">
                  {s.label}
                </dt>
                <dd className="mt-1 font-display text-xl font-bold text-[var(--ink)] tabular-nums">
                  {s.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Clean Portrait Card */}
        <div className="mx-auto w-full max-w-[300px] lg:ml-auto lg:mr-0">
          <div className="bento-card overflow-hidden rounded-3xl p-2.5">
            <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-[var(--bg)]">
              <img
                src={portrait}
                alt={profile.name}
                className="h-full w-full object-cover object-top"
                loading="eager"
                fetchPriority="high"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-300">
                  Toriiminds · Bangalore
                </p>
                <p className="text-xs text-white">
                  prashanth.b · Prashanthncet
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

import React from 'react';
import { usePortfolio } from '../../context/usePortfolio';
import { githubAccounts } from '../../lib/github';
import { ChapterHead } from '../ui';
import { CountUp, Reveal } from '../motion';

const ExtLink: React.FC<{ href: string; children: React.ReactNode; external?: boolean }> = ({ href, children, external = true }) => (
  <a
    href={href}
    {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    className="inline-flex min-h-10 max-w-full items-center break-words font-semibold"
  >
    <span className="underline-draw max-w-full break-words">{children}</span>
  </a>
);

const Row: React.FC<{ term: string; children: React.ReactNode }> = ({ term, children }) => (
  <div className="grid grid-cols-[5.5rem_minmax(0,1fr)] items-baseline gap-4 border-b border-line px-5 py-2.5 text-sm last:border-b-0 sm:grid-cols-[6.5rem_minmax(0,1fr)]">
    <dt className="label">{term}</dt>
    <dd className="m-0 min-w-0 break-words">{children}</dd>
  </div>
);

export const About: React.FC = () => {
  const { data } = usePortfolio();
  const { profile, experience, languages, interests } = data;
  const current = experience[0];
  const github = githubAccounts(profile);
  const sentences = profile.bio.split(/(?<=[.!?])\s+/).filter(Boolean);
  const lead = sentences.slice(0, 2).join(' ');
  const rest = sentences.slice(2).join(' ');

  return (
    <section id="about" className="relative py-12 sm:py-16" aria-label="About">
      <div className="wrap">
        <ChapterHead id="about" title="About me" kicker="Background, numbers and the details." />

        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-14">
          {/* story + numbers */}
          <div className="min-w-0">
            <Reveal>
              <p className="max-w-2xl break-words text-lg font-semibold leading-snug sm:text-xl">{lead}</p>
            </Reveal>
            {rest && (
              <Reveal delay={0.08}>
                <p className="mt-5 max-w-2xl break-words text-[15px] leading-relaxed text-muted">{rest}</p>
              </Reveal>
            )}

            {profile.heroStats.length > 0 && (
              <dl className="m-0 mt-10 grid grid-cols-3 overflow-hidden rounded-2xl border border-line">
                {profile.heroStats.map((s, i) => (
                  <Reveal key={s.id} delay={i * 0.08} className="min-w-0 border-r border-line p-4 last:border-r-0 sm:p-5">
                    <dd className="m-0">
                      <CountUp value={s.value} className="display block break-words text-xl sm:text-2xl" />
                    </dd>
                    <dt className="mt-2 text-xs leading-snug text-muted">{s.label}</dt>
                  </Reveal>
                ))}
              </dl>
            )}
          </div>

          {/* details card */}
          <Reveal delay={0.12} className="min-w-0">
            <div className="overflow-hidden rounded-2xl border border-line">
              {current && (
                <div className="bg-accent p-5 text-on-accent">
                  <p className="text-xs font-bold">Currently</p>
                  <h3 className="mt-1 break-words font-display text-lg font-bold leading-snug">{current.role}</h3>
                  <p className="mt-1 break-words text-sm font-semibold">
                    {current.company} <span className="tabular font-medium opacity-75">· {current.period}</span>
                  </p>
                </div>
              )}
              <dl className="m-0">
                {profile.location && <Row term="Location">{profile.location}</Row>}
                {profile.email && (
                  <Row term="Email">
                    <ExtLink href={`mailto:${profile.email}`} external={false}>{profile.email}</ExtLink>
                  </Row>
                )}
                {profile.phone && (
                  <Row term="Phone">
                    <ExtLink href={`tel:${profile.phone.replace(/[^\d+]/g, '')}`} external={false}>{profile.phone}</ExtLink>
                  </Row>
                )}
                {profile.linkedinUrl && (
                  <Row term="LinkedIn">
                    <ExtLink href={profile.linkedinUrl}>{profile.linkedinHandle || profile.linkedinUrl}</ExtLink>
                  </Row>
                )}
                {github.map((g, i) => (
                  <Row key={g.url} term={github.length > 1 ? `GitHub ${i + 1}` : 'GitHub'}>
                    <ExtLink href={g.url}>{g.handle}</ExtLink>
                  </Row>
                ))}
                {languages.length > 0 && <Row term="Languages">{languages.join(', ')}</Row>}
                {interests.length > 0 && <Row term="Interests">{interests.join(', ')}</Row>}
              </dl>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
};

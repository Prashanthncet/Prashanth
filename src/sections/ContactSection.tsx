import { useState } from 'react';
import { Check, Copy, ExternalLink, Mail, Phone } from 'lucide-react';
import { usePortfolio } from '../context/usePortfolio';
import { githubAccounts } from '../lib/github';
import { Github, Linkedin } from '../components/ui';

export function ContactSection({ onOpenGame }: { onOpenGame: () => void }) {
  const { data } = usePortfolio();
  const { profile } = data;
  const [copied, setCopied] = useState(false);

  const copyEmail = () => {
    navigator.clipboard?.writeText(profile.email).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  };

  return (
    <footer id="contact" className="relative pb-16 pt-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="bento-card rounded-3xl p-6 sm:p-10">
          <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--emerald)]">
                {profile.availabilityText}
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold text-[var(--ink)] sm:text-4xl">
                Let&apos;s build something reliable.
              </h2>
              <p className="mt-2 text-sm text-[var(--ink-muted)]">{profile.location}</p>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 rounded-2xl border border-[var(--rule)] bg-[var(--chip-bg)] px-4 py-3">
                <a
                  href={`mailto:${profile.email}`}
                  className="flex items-center gap-2.5 text-sm font-medium text-[var(--ink)] hover:text-[var(--primary)]"
                >
                  <Mail size={16} className="text-[var(--primary)]" />
                  {profile.email}
                </a>
                <button
                  type="button"
                  onClick={copyEmail}
                  className="inline-flex items-center gap-1 rounded-full border border-[var(--rule)] bg-[var(--surface)] px-3 py-1 text-xs font-semibold text-[var(--ink)] hover:border-[var(--primary)]"
                >
                  {copied ? <Check size={12} /> : <Copy size={12} />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>

              <a
                href={`tel:${profile.phone.replace(/\s+/g, '')}`}
                className="flex items-center gap-2.5 rounded-2xl border border-[var(--rule)] bg-[var(--chip-bg)] px-4 py-3 text-sm font-medium text-[var(--ink)] hover:border-[var(--primary)]"
              >
                <Phone size={16} className="text-[var(--emerald)]" />
                {profile.phone}
              </a>

              <div className="flex flex-wrap gap-2 pt-1">
                <a
                  href={profile.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--rule)] bg-[var(--chip-bg)] px-4 py-2 text-xs font-semibold text-[var(--ink)] hover:border-[var(--primary)]"
                >
                  <Linkedin size={14} /> LinkedIn <ExternalLink size={11} />
                </a>
                {githubAccounts(profile).map((g) => (
                  <a
                    key={g.url}
                    href={g.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--rule)] bg-[var(--chip-bg)] px-4 py-2 text-xs font-semibold text-[var(--ink)] hover:border-[var(--primary)]"
                  >
                    <Github size={14} /> {g.handle} <ExternalLink size={11} />
                  </a>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--rule)] pt-5 text-xs text-[var(--ink-muted)]">
            <p>© 2026 {profile.name} · Bangalore, India</p>
            <button
              type="button"
              onClick={onOpenGame}
              className="hover:text-[var(--ink)]"
            >
              3D Mini-Game
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}

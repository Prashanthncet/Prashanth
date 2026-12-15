import React, { useState } from 'react';
import { ArrowUpRight, Check, Copy, Mail, MapPin, Phone, Send } from 'lucide-react';
import { githubAccounts } from '../../lib/github';
import { usePortfolio } from '../../context/usePortfolio';
import { Geo, Github, Linkedin, Reveal, Section, SectionHeading } from '../ui';

export const Contact: React.FC = () => {
  const { data } = usePortfolio();
  const { profile, theme } = data;
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState('');
  const [msg, setMsg] = useState('');

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch { /* clipboard unavailable */ }
  };
  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(`Hello from ${name || 'your portfolio'}`);
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${encodeURIComponent(msg)}`;
  };

  const channels = [
    { icon: Mail, label: 'Email', value: profile.email, href: `mailto:${profile.email}` },
    { icon: Phone, label: 'Phone', value: profile.phone, href: `tel:${profile.phone.replace(/[^+\d]/g, '')}` },
    { icon: Linkedin, label: 'LinkedIn', value: profile.linkedinHandle, href: profile.linkedinUrl },
    ...githubAccounts(profile).map((g, i) => ({ icon: Github, label: i === 0 ? 'GitHub' : 'GitHub (secondary)', value: g.handle, href: g.url })),
  ].filter((c) => c.value);
  const field = 'w-full rounded-xl border border-line bg-bg/60 px-4 py-3 text-sm outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20';

  return (
    <>
      <Section id="contact">
        <SectionHeading index="07" eyebrow="Contact" title="Get in" accent="touch" desc="Have a project, a role or a question? Let's talk." />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
          <Reveal x={-24} y={0}>
            <div className="card relative h-full overflow-hidden p-6 sm:p-8">
              <Geo kind="hex" className="-right-8 -top-8 h-36 w-36 animate-float" />
              <Geo kind="diamond" className="bottom-6 right-6 h-10 w-10" />
              {theme.showAvailabilityBadge && profile.availabilityText && (
                <span className="relative inline-flex max-w-full items-center gap-2 rounded-full border border-accent2/40 bg-accent2/10 px-3 py-1.5 text-xs text-accent2">
                  <span className="relative flex h-2 w-2 shrink-0"><span className="absolute inset-0 animate-pulse-ring rounded-full bg-accent2" /><span className="relative h-2 w-2 rounded-full bg-accent2" /></span>
                  <span className="break-words">{profile.availabilityText}</span>
                </span>
              )}
              <h3 className="relative mt-5 break-words text-2xl font-bold leading-tight sm:text-3xl xl:text-4xl">
                Let&apos;s build <span className="grad-text">something</span> great together.
              </h3>
              <ul className="relative mt-8 space-y-2">
                {channels.map((c) => (
                  <li key={c.label}>
                    <a href={c.href} target={c.href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer"
                      className="group flex min-h-14 items-center gap-4 rounded-xl border border-transparent p-2 transition-all hover:border-line hover:bg-bg/50">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-accent/15 text-accent2 transition-transform group-hover:scale-110 group-hover:-rotate-6"><c.icon size={18} /></span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-mono-label text-xs uppercase tracking-widest text-muted">{c.label}</span>
                        <span className="block break-all text-sm font-medium sm:text-base">{c.value}</span>
                      </span>
                      <ArrowUpRight size={16} className="shrink-0 -translate-x-1 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
                    </a>
                  </li>
                ))}
              </ul>
              {profile.location && <p className="relative mt-5 flex items-start gap-2 text-sm text-muted"><MapPin size={14} className="mt-0.5 shrink-0 text-accent2" />{profile.location}</p>}
            </div>
          </Reveal>

          <Reveal x={24} y={0}>
            <form onSubmit={send} className="card relative h-full p-6 sm:p-8">
              <h3 className="text-xl font-bold sm:text-2xl">Send a quick message</h3>
              <p className="mt-1 text-sm text-muted">Opens your email app with everything filled in.</p>
              <label className="mt-6 block text-xs font-semibold uppercase tracking-wider text-muted" htmlFor="c-name">Your name</label>
              <input id="c-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Jane Doe" className={`${field} mt-2`} />
              <label className="mt-4 block text-xs font-semibold uppercase tracking-wider text-muted" htmlFor="c-msg">Message</label>
              <textarea id="c-msg" required rows={6} value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Tell me about your project…" className={`${field} mt-2 resize-y`} />
              <div className="mt-5 flex flex-wrap gap-3">
                <button type="submit" className="grad-bg group inline-flex min-h-12 items-center gap-2 rounded-xl px-6 font-semibold shadow-lg shadow-accent/25 transition hover:-translate-y-0.5">
                  Send message <Send size={16} className="transition group-hover:translate-x-1" />
                </button>
                <button type="button" onClick={copy} className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-line px-5 font-semibold transition hover:border-accent">
                  {copied ? <><Check size={16} className="text-emerald-500" /> Copied</> : <><Copy size={16} /> Copy email</>}
                </button>
              </div>
            </form>
          </Reveal>
        </div>
      </Section>

    </>
  );
};

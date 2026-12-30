import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Check, CircleCheck, Copy, Mail, MapPin, Phone, Send } from 'lucide-react';
import { usePortfolio } from '../../context/usePortfolio';
import { githubAccounts } from '../../lib/github';
import { goToSection } from '../../lib/useSectionRoutes';
import { Marquee, Reveal } from '../motion';
import { ChapterHead, Github, Linkedin } from '../ui';
import { useNavItems } from '../../context/useSections';

const STROKE: React.CSSProperties = { color: 'transparent', WebkitTextStroke: '1.5px var(--outline)' };
const FIELD =
  'w-full min-h-11 rounded-xl border border-line bg-bg px-4 py-3 text-[15px] text-ink outline-none transition-colors placeholder:text-muted/70 focus:border-accent';
const TOPICS = ['Web app / MERN project', 'AI & NLP work', 'Technical training', 'Something else'] as const;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const Method: React.FC<{
  href: string;
  icon: React.ReactNode;
  label: string;
  value: string;
  external?: boolean;
  action?: React.ReactNode;
}> = ({ href, icon, label, value, external = true, action }) => (
  <li className="flex min-w-0 items-center gap-3 border-b border-line last:border-b-0">
    <a
      href={href}
      {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
      aria-label={`${label}: ${value}`}
      className="group flex min-h-14 min-w-0 flex-1 items-center gap-4 px-5 py-3 transition-colors hover:bg-raised"
    >
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-accent text-on-accent">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-xs text-muted">{label}</span>
        <span className="block break-words text-[15px] font-semibold">{value}</span>
      </span>
      <ArrowUpRight aria-hidden size={18} className="shrink-0 text-muted transition-transform duration-300 group-hover:rotate-45 group-hover:text-ink" />
    </a>
    {action && <span className="pr-4">{action}</span>}
  </li>
);

export const Contact: React.FC<{ onOpenGame: () => void }> = ({ onOpenGame }) => {
  const { data, setIsAdminOpen } = usePortfolio();
  const { profile } = data;
  const reduce = useReducedMotion();
  const [year] = useState(() => new Date().getFullYear());
  const accounts = githubAccounts(profile);
  const NAV_ITEMS = useNavItems();

  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const [form, setForm] = useState({ name: '', email: '', topic: TOPICS[0] as string, message: '' });
  const [touched, setTouched] = useState(false);
  const [sent, setSent] = useState(false);
  const errors = {
    name: form.name.trim().length < 2 ? 'Please enter your name.' : '',
    email: !EMAIL_RE.test(form.email.trim()) ? 'Please enter a valid email address.' : '',
    message: form.message.trim().length < 10 ? 'Tell me a little more (at least 10 characters).' : '',
  };
  const invalid = Object.values(errors).some(Boolean);
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (invalid) return;
    const subject = `${form.topic} — enquiry from ${form.name.trim()}`;
    const body = `${form.message.trim()}\n\n${form.name.trim()}\n${form.email.trim()}`;
    window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };

  const services = profile.title.split(/,|&/).map((t) => t.trim()).filter(Boolean);
  const marqueeName = profile.name.toUpperCase();
  const err = (k: 'name' | 'email' | 'message') =>
    touched && errors[k] ? (
      <p id={`err-${k}`} role="alert" className="mt-1.5 text-xs font-semibold text-accent">
        {errors[k]}
      </p>
    ) : null;
  const aria = (k: 'name' | 'email' | 'message') =>
    touched && errors[k] ? { 'aria-invalid': true as const, 'aria-describedby': `err-${k}` } : {};

  return (
    <section id="contact" className="relative mt-10 rounded-t-[2rem] bg-surface pt-12 sm:mt-14 sm:rounded-t-[3rem] sm:pt-16">
      <div className="wrap">
        <ChapterHead id="contact" title="Let’s work together" />

        <div className="grid min-w-0 gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-14">
          {/* left: how to reach me */}
          <div className="min-w-0">
            <Reveal>
              <p className="max-w-md text-lg font-semibold leading-snug sm:text-xl">
                Have a project, a team to train or an idea to test? Send a note and I’ll get back to you.
              </p>
              {profile.availabilityText && (
                <p className="mt-4 inline-flex max-w-full items-center gap-2 rounded-full border border-line bg-bg px-4 py-2 text-sm font-semibold">
                  <span aria-hidden className="h-2 w-2 shrink-0 rounded-full bg-emerald" />
                  <span className="min-w-0 break-words">{profile.availabilityText}</span>
                </p>
              )}
            </Reveal>

            {services.length > 0 && (
              <Reveal delay={0.05}>
                <p className="label mt-8">I can help with</p>
                <ul className="m-0 mt-3 flex list-none flex-wrap gap-2 p-0">
                  {services.map((s) => (
                    <li key={s} className="rounded-full border border-line px-3.5 py-1.5 text-sm font-semibold">{s}</li>
                  ))}
                </ul>
              </Reveal>
            )}

            <Reveal delay={0.1}>
              <ul className="m-0 mt-8 list-none overflow-hidden rounded-2xl border border-line bg-bg p-0">
                {profile.email && (
                  <Method
                    href={`mailto:${profile.email}`}
                    icon={<Mail size={18} aria-hidden />}
                    label="Email"
                    value={profile.email}
                    external={false}
                    action={
                      <button
                        type="button"
                        onClick={copy}
                        aria-label="Copy email address"
                        className="inline-flex h-10 items-center gap-1.5 rounded-full border border-line px-3.5 text-xs font-bold transition-colors hover:bg-ink hover:text-bg"
                      >
                        {copied ? <Check size={14} aria-hidden /> : <Copy size={14} aria-hidden />}
                        {copied ? 'Copied' : 'Copy'}
                      </button>
                    }
                  />
                )}
                {profile.phone && (
                  <Method href={`tel:${profile.phone.replace(/[^\d+]/g, '')}`} icon={<Phone size={18} aria-hidden />} label="Phone" value={profile.phone} external={false} />
                )}
                {profile.linkedinUrl && (
                  <Method href={profile.linkedinUrl} icon={<Linkedin size={18} />} label="LinkedIn" value={profile.linkedinHandle || profile.linkedinUrl} />
                )}
                {accounts.map((g) => (
                  <Method key={g.url} href={g.url} icon={<Github size={18} />} label="GitHub" value={g.handle} />
                ))}
              </ul>
              <span className="sr-only" role="status" aria-live="polite">{copied ? 'Email address copied to clipboard' : ''}</span>
              {profile.location && (
                <p className="mt-4 flex items-start gap-2 text-sm text-muted">
                  <MapPin size={16} aria-hidden className="mt-0.5 shrink-0" />
                  <span className="min-w-0 break-words">Based in {profile.location}</span>
                </p>
              )}
            </Reveal>
          </div>

          {/* right: form */}
          <Reveal delay={0.1} className="min-w-0">
            {sent ? (
              <div role="status" className="rounded-2xl border border-line bg-bg p-6 sm:p-8">
                <CircleCheck aria-hidden size={36} className="text-accent" />
                <h3 className="mt-4 font-display text-xl font-bold sm:text-2xl">Your email app should be opening</h3>
                <p className="mt-2 max-w-md text-[15px] text-muted">
                  The message is prefilled, so just press send there. If nothing opened, copy my address and write to me directly.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <button type="button" onClick={copy} className="btn btn-solid">
                    {copied ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />} {copied ? 'Copied' : profile.email}
                  </button>
                  <button type="button" onClick={() => setSent(false)} className="btn btn-line">Write another message</button>
                </div>
              </div>
            ) : (
              <form onSubmit={submit} noValidate aria-label="Send me a message" className="grid min-w-0 gap-5 rounded-2xl border border-line bg-bg p-5 sm:p-8">
                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="min-w-0">
                    <label htmlFor="c-name" className="mb-1.5 block text-sm font-semibold">Your name</label>
                    <input id="c-name" name="name" type="text" autoComplete="name" value={form.name} onChange={set('name')} placeholder="Jane Doe" className={FIELD} {...aria('name')} />
                    {err('name')}
                  </div>
                  <div className="min-w-0">
                    <label htmlFor="c-email" className="mb-1.5 block text-sm font-semibold">Your email</label>
                    <input id="c-email" name="email" type="email" autoComplete="email" value={form.email} onChange={set('email')} placeholder="jane@company.com" className={FIELD} {...aria('email')} />
                    {err('email')}
                  </div>
                </div>

                <fieldset className="m-0 min-w-0 border-0 p-0">
                  <legend className="mb-2 text-sm font-semibold">What is it about?</legend>
                  <div className="flex flex-wrap gap-2" role="radiogroup">
                    {TOPICS.map((t) => (
                      <label key={t} className="cursor-pointer">
                        <input type="radio" name="topic" value={t} checked={form.topic === t} onChange={() => setForm((f) => ({ ...f, topic: t }))} className="peer sr-only" />
                        <span className="inline-flex min-h-10 items-center rounded-full border border-line px-4 text-sm font-semibold transition-colors peer-checked:border-accent peer-checked:bg-accent peer-checked:text-on-accent peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-accent hover:border-ink">
                          {t}
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>

                <div className="min-w-0">
                  <label htmlFor="c-message" className="mb-1.5 block text-sm font-semibold">Your message</label>
                  <textarea id="c-message" name="message" rows={5} value={form.message} onChange={set('message')} placeholder="Tell me about your project, timeline and goals…" className={`${FIELD} resize-y`} {...aria('message')} />
                  {err('message')}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4">
                  <p className="max-w-xs text-xs text-muted">This opens your email app with everything prefilled. Nothing is stored on this site.</p>
                  <button type="submit" className="btn btn-solid">
                    Send message <Send size={16} aria-hidden />
                  </button>
                </div>
              </form>
            )}
          </Reveal>
        </div>
      </div>

      {/* footer */}
      <footer className="mt-14 border-t border-line pt-10 sm:mt-20">
        <div className="wrap grid gap-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-16">
          <div className="min-w-0">
            <p className="font-display text-xl font-bold">{profile.name}</p>
            <p className="mt-1 text-sm text-muted">{profile.title}</p>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted">
              {profile.name} is a MERN stack developer, AI/NLP engineer and technical trainer at Toriiminds in Yelahanka, Bangalore, who builds the Nagarjuna institutions’ web platforms (NCET, NCMS, NDC and NPUC).
            </p>
          </div>

          <nav aria-label="Footer" className="grid min-w-0 grid-cols-2 gap-8">
            <div>
              <p className="label">Explore</p>
              <ul className="m-0 mt-3 grid list-none gap-1 p-0">
                {NAV_ITEMS.map((n) => (
                  <li key={n.id}>
                    <button type="button" onClick={() => goToSection(n.id)} className="inline-flex min-h-9 items-center text-sm font-semibold text-muted transition-colors hover:text-ink">
                      {n.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="label">Elsewhere</p>
              <ul className="m-0 mt-3 grid list-none gap-1 p-0">
                {profile.linkedinUrl && (
                  <li><a href={profile.linkedinUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-9 items-center text-sm font-semibold text-muted transition-colors hover:text-ink">LinkedIn</a></li>
                )}
                {accounts.map((g) => (
                  <li key={g.url}><a href={g.url} target="_blank" rel="noreferrer" className="inline-flex min-h-9 items-center break-all text-sm font-semibold text-muted transition-colors hover:text-ink">GitHub · {g.handle}</a></li>
                ))}
                {profile.email && (
                  <li><a href={`mailto:${profile.email}`} className="inline-flex min-h-9 items-center break-all text-sm font-semibold text-muted transition-colors hover:text-ink">{profile.email}</a></li>
                )}
              </ul>
            </div>
          </nav>
        </div>

        <Marquee className="mt-12 select-none">
          {Array.from({ length: 4 }, (_, i) => (
            <span key={i} className="display flex items-center whitespace-nowrap text-[clamp(1.8rem,5vw,4rem)]" style={STROKE}>
              <span className="px-6 sm:px-10">{marqueeName}</span>
              <span className="px-2">✦</span>
            </span>
          ))}
        </Marquee>

        <div className="wrap flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-8 text-sm text-muted">
          <p className="min-w-0 break-words">
            © <span className="tabular">{year}</span> {profile.name}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={() => setIsAdminOpen(true)} className="btn btn-line">Admin</button>
            <button type="button" onClick={onOpenGame} className="btn btn-line">Play mini game</button>
            <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })} className="btn btn-line">
              Back to top
            </button>
          </div>
        </div>
      </footer>
    </section>
  );
};

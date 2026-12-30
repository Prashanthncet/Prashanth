import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Gamepad2, Moon, Sun, X } from 'lucide-react';
import { usePortfolio } from '../../context/usePortfolio';
import { goToSection } from '../../lib/useSectionRoutes';
import { Magnetic } from '../motion';
import { EASE } from '../motion/utils';
import { Github, Linkedin } from '../ui';
import { githubAccounts } from '../../lib/github';
import { useNavItems } from '../../context/useSections';

export function NavBar({ onOpenGame }: { onOpenGame: () => void }) {
  const { data, updateData } = usePortfolio();
  const isLight = data.theme.colorMode === 'light';
  const NAV_ITEMS = useNavItems();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('home');
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setHidden(y > last && y > 240);
      last = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    );
    NAV_ITEMS.forEach((n) => {
      const el = document.getElementById(n.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [NAV_ITEMS]);

  useEffect(() => {
    document.documentElement.style.overflow = open ? 'hidden' : '';
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [open]);

  /** Theme change expands from the button as a circle (View Transitions API); falls back to an instant swap. */
  const toggleTheme = (e: React.MouseEvent<HTMLButtonElement>) => {
    const next = isLight ? 'dark' : 'light';
    const apply = () => {
      document.documentElement.classList.toggle('theme-light', next === 'light');
      updateData((p) => ({ ...p, theme: { ...p.theme, colorMode: next } }));
    };
    const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };
    if (!doc.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return apply();
    const r = e.currentTarget.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    doc.startViewTransition(() => flushSync(apply)).ready.then(() =>
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 750, easing: 'cubic-bezier(.7,0,.2,1)', pseudoElement: '::view-transition-new(root)' },
      ),
    );
  };

  const go = (id: string) => {
    setOpen(false);
    window.setTimeout(() => goToSection(id), open ? 450 : 0);
  };
  const iconBtn = 'grid h-11 w-11 place-items-center rounded-full border border-line transition-colors hover:bg-ink hover:text-bg';

  return (
    <>
      <motion.header
        animate={{ y: hidden && !open ? '-110%' : 0 }}
        transition={{ duration: 0.45, ease: EASE }}
        className="fixed inset-x-0 top-0 z-50"
      >
        <div className="wrap flex h-16 items-center justify-between sm:h-20">
          <button onClick={() => go('home')} className="flex items-center gap-3 font-display text-lg font-extrabold tracking-tight" aria-label="Go to top">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-accent text-sm font-black text-on-accent">{data.profile.monogram}</span>
            <span className="hidden sm:block">{data.profile.name}</span>
          </button>

          <nav className="hidden items-center gap-1 rounded-full border border-line bg-bg/70 p-1 backdrop-blur-md lg:flex" aria-label="Primary">
            {NAV_ITEMS.filter((n) => n.id !== 'home').map((n) => (
              <button
                key={n.id}
                onClick={() => go(n.id)}
                aria-current={active === n.id ? 'true' : undefined}
                className={`relative rounded-full px-4 py-2 text-sm font-semibold transition-colors ${active === n.id ? 'text-on-accent' : 'text-muted hover:text-ink'}`}
              >
                {active === n.id && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-accent" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
                <span className="relative">{n.label}</span>
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button onClick={onOpenGame} className={iconBtn} aria-label="Play mini game" data-cursor="Play"><Gamepad2 size={18} /></button>
            <button onClick={toggleTheme} className={iconBtn} aria-label={isLight ? 'Switch to dark mode' : 'Switch to light mode'}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.span key={isLight ? 'm' : 's'} initial={{ rotate: -90, opacity: 0, scale: 0.5 }} animate={{ rotate: 0, opacity: 1, scale: 1 }} exit={{ rotate: 90, opacity: 0, scale: 0.5 }} transition={{ duration: 0.22 }}>
                  {isLight ? <Moon size={18} /> : <Sun size={18} />}
                </motion.span>
              </AnimatePresence>
            </button>
            <button onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'} className="group flex h-11 items-center gap-2 rounded-full bg-ink pl-5 pr-4 text-sm font-bold text-bg lg:hidden">
              Menu <span className="grid gap-[5px]"><i className="block h-[2px] w-5 bg-bg" /><i className="block h-[2px] w-3 bg-bg transition-all group-hover:w-5" /></span>
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            key="menu"
            initial={{ clipPath: 'circle(0% at calc(100% - 3rem) 2.5rem)' }}
            animate={{ clipPath: 'circle(150% at calc(100% - 3rem) 2.5rem)' }}
            exit={{ clipPath: 'circle(0% at calc(100% - 3rem) 2.5rem)' }}
            transition={{ duration: 0.7, ease: EASE }}
            className="fixed inset-0 z-[55] flex flex-col justify-between bg-accent p-5 pt-24 text-on-accent sm:p-10 sm:pt-28 lg:hidden"
          >
            <button onClick={() => setOpen(false)} aria-label="Close menu" className="absolute right-5 top-4 grid h-11 w-11 place-items-center rounded-full border border-current sm:right-10"><X size={20} /></button>
            <ul>
              {NAV_ITEMS.map((n, i) => (
                <li key={n.id} className="overflow-hidden border-b border-current/20">
                  <motion.button
                    initial={{ y: '100%' }}
                    animate={{ y: 0, transition: { delay: 0.25 + i * 0.05, duration: 0.7, ease: EASE } }}
                    exit={{ y: '100%', transition: { duration: 0.2 } }}
                    onClick={() => go(n.id)}
                    className="display flex w-full items-baseline gap-4 py-2 text-left text-[clamp(1.6rem,8vw,3.2rem)]"
                  >
                    <span className="text-xs font-bold tabular opacity-60">{String(i + 1).padStart(2, '0')}</span>
                    {n.label}
                  </motion.button>
                </li>
              ))}
            </ul>
            <div className="flex items-center gap-3 pt-6">
              {githubAccounts(data.profile).map((g) => (
                <a key={g.url} href={g.url} target="_blank" rel="noreferrer" aria-label={`GitHub ${g.handle}`} className="grid h-11 w-11 place-items-center rounded-full border border-current"><Github /></a>
              ))}
              <a href={data.profile.linkedinUrl} target="_blank" rel="noreferrer" aria-label="LinkedIn" className="grid h-11 w-11 place-items-center rounded-full border border-current"><Linkedin /></a>
              <Magnetic className="ml-auto"><span className="text-sm font-bold">{data.profile.email}</span></Magnetic>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

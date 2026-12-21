import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { Gamepad2, Menu, Moon, Sun, X } from 'lucide-react';
import { NAV_ITEMS } from './navItems';
import { usePortfolio } from '../../context/usePortfolio';
import { pathForId } from '../../lib/seo';
import { goToSection } from '../../lib/useSectionRoutes';

export const Navbar: React.FC<{ onOpenGame: () => void }> = ({ onOpenGame }) => {
  const { data, updateData } = usePortfolio();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string>('home');
  const [scrolled, setScrolled] = useState(false);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 28 });
  const isLight = data.theme.colorMode === 'light';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const els = NAV_ITEMS.map((n) => document.getElementById(n.id)).filter(
      (e): e is HTMLElement => !!e,
    );
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActive(e.target.id));
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const toggleMode = () => {
    const r = document.documentElement;
    r.classList.add('theme-anim');
    window.setTimeout(() => r.classList.remove('theme-anim'), 700);
    updateData((p) => ({
      ...p,
      theme: { ...p.theme, colorMode: p.theme.colorMode === 'light' ? 'dark' : 'light' },
    }));
  };

  const go = (id: string) => {
    setOpen(false);
    goToSection(id);
  };

  const iconBtn =
    'grid h-11 w-11 place-items-center rounded-xl border border-line text-muted transition hover:border-accent hover:text-ink';

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
        scrolled ? 'border-b border-line bg-bg/80 backdrop-blur-xl' : 'bg-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-10">
        <button
          onClick={() => go('home')}
          className="group flex items-center gap-2.5"
          aria-label="Go to top"
        >
          <span className="clip-hex grad-bg grid h-9 w-9 place-items-center font-display text-sm font-bold transition-transform group-hover:rotate-[30deg]">
            <span className="group-hover:-rotate-[30deg] transition-transform">{data.profile.monogram}</span>
          </span>
          <span className="hidden font-display text-sm font-semibold tracking-tight min-[400px]:block">
            {data.profile.name}
          </span>
        </button>

        <nav className="hidden items-center gap-0.5 xl:flex" aria-label="Primary">
          {NAV_ITEMS.map((n) => (
            <a
              key={n.id}
              href={pathForId(n.id)}
              onClick={(e) => { e.preventDefault(); go(n.id); }}
              className={`relative rounded-lg px-3 py-2 text-[13px] font-medium transition-colors ${
                active === n.id ? 'text-ink' : 'text-muted hover:text-ink'
              }`}
            >
              {n.label}
              {active === n.id && (
                <motion.span
                  layoutId="nav-underline"
                  className="absolute inset-x-3 -bottom-px h-0.5 rounded-full grad-bg"
                />
              )}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button onClick={onOpenGame} className={iconBtn} aria-label="Play mini game" title="Mini game">
            <Gamepad2 size={18} />
          </button>
          <button onClick={toggleMode} className={iconBtn} aria-label="Toggle light/dark mode">
            {isLight ? <Moon size={18} /> : <Sun size={18} />}
          </button>
          <button
            onClick={() => setOpen((o) => !o)}
            className={`${iconBtn} xl:hidden`}
            aria-label="Menu"
            aria-expanded={open}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>
      <motion.div style={{ scaleX: progress }} className="h-0.5 origin-left grad-bg" />

      <AnimatePresence>
        {open && (
          <motion.nav
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-line bg-bg/95 px-4 pb-4 pt-2 backdrop-blur-xl xl:hidden"
            aria-label="Mobile"
          >
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {NAV_ITEMS.map((n) => (
                <a
                  key={n.id}
                  href={pathForId(n.id)}
                  onClick={(e) => { e.preventDefault(); go(n.id); }}
                  className={`min-h-11 rounded-xl border px-3 py-2.5 text-left text-sm font-medium ${
                    active === n.id ? 'border-accent text-ink' : 'border-line text-muted'
                  }`}
                >
                  {n.label}
                </a>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
};

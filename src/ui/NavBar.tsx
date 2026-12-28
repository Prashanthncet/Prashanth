import { Gamepad2, Menu, Moon, Sun, X } from 'lucide-react';
import { useState } from 'react';
import { usePortfolio } from '../context/usePortfolio';

const LINKS = [
  { id: 'home', label: 'Overview' },
  { id: 'skills', label: 'Skills' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'credentials', label: 'Credentials' },
];

export function NavBar({ onOpenGame }: { onOpenGame: () => void }) {
  const { data, updateData } = usePortfolio();
  const isLight = data.theme.colorMode === 'light';
  const [open, setOpen] = useState(false);

  const toggleTheme = () => {
    updateData((prev) => ({
      ...prev,
      theme: {
        ...prev.theme,
        colorMode: prev.theme.colorMode === 'dark' ? 'light' : 'dark',
      },
    }));
  };

  const jump = (id: string) => {
    setOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header className="fixed inset-x-0 top-0 z-30 p-3 sm:p-4">
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex max-w-6xl items-center justify-between gap-3 rounded-2xl border border-[var(--rule)] bg-[var(--nav-bg)] px-3.5 py-2 backdrop-blur-xl"
      >
        <button
          type="button"
          onClick={() => jump('home')}
          className="flex items-center gap-2.5 rounded-xl px-1 py-0.5 text-left transition hover:bg-[var(--chip-bg)]"
        >
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-[#E11D48] to-[#F59E0B] text-xs font-bold tracking-wider text-white">
            PB
          </span>
          <span className="hidden min-[420px]:block">
            <span className="block font-display text-sm font-semibold leading-tight text-[var(--ink)]">
              Prashanth B
            </span>
            <span className="block text-[11px] text-[var(--ink-muted)]">
              MERN &amp; AI Engineer
            </span>
          </span>
        </button>

        <div className="hidden items-center gap-1 md:flex">
          {LINKS.map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => jump(l.id)}
              className="rounded-full px-3.5 py-1.5 text-xs font-medium text-[var(--ink-muted)] transition hover:bg-[var(--chip-bg)] hover:text-[var(--ink)]"
            >
              {l.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggleTheme}
            title={isLight ? 'Switch to dark mode' : 'Switch to light mode'}
            aria-label={isLight ? 'Switch to dark mode' : 'Switch to light mode'}
            className="grid h-9 w-9 place-items-center rounded-full border border-[var(--rule)] text-[var(--ink-muted)] transition hover:border-[var(--primary)] hover:text-[var(--ink)]"
          >
            {isLight ? <Moon size={15} /> : <Sun size={15} />}
          </button>
          <button
            type="button"
            onClick={onOpenGame}
            title="Play Zombie Survival 3D"
            aria-label="Open Zombie Survival Mini-Game"
            className="hidden h-9 w-9 place-items-center rounded-full border border-[var(--rule)] text-[var(--ink-muted)] transition hover:border-[var(--primary)] hover:text-[var(--ink)] sm:grid"
          >
            <Gamepad2 size={15} />
          </button>
          <button
            type="button"
            onClick={() => jump('contact')}
            className="inline-flex h-9 items-center rounded-full bg-[var(--primary)] px-4 text-xs font-semibold text-white transition hover:opacity-90"
          >
            Contact
          </button>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="grid h-9 w-9 place-items-center rounded-full border border-[var(--rule)] text-[var(--ink)] md:hidden"
          >
            {open ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="mx-auto mt-2 max-w-6xl rounded-2xl border border-[var(--rule)] bg-[var(--surface)] p-3 backdrop-blur-xl md:hidden">
          <div className="grid grid-cols-2 gap-1.5">
            {LINKS.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => jump(l.id)}
                className="rounded-xl bg-[var(--chip-bg)] px-3 py-2.5 text-left text-xs font-medium text-[var(--ink)]"
              >
                {l.label}
              </button>
            ))}
          </div>
          <div className="mt-2.5 flex gap-2 border-t border-[var(--rule)] pt-2.5">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onOpenGame();
              }}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[var(--rule)] py-2 text-xs text-[var(--ink-muted)]"
            >
              <Gamepad2 size={14} /> 3D Mini-Game
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

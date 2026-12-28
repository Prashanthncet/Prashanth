import { useWorld } from '../world/store';

export function Loader() {
  const ready = useWorld((s) => s.ready);
  if (ready) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] bg-white/10"
    >
      <div className="h-full w-1/2 animate-pulse bg-[var(--primary)]" />
    </div>
  );
}

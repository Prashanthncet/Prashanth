import { usePortfolio } from './usePortfolio';
import type { SectionConfig } from '../types/portfolio';

const pad = (n: number) => String(n).padStart(2, '0');

/** Menu entries: Intro, every visible section in order, then Contact. */
export const useNavItems = (): { id: string; label: string }[] => {
  const { data } = usePortfolio();
  return [
    { id: 'home', label: 'Intro' },
    ...data.sections.filter((s) => s.visible).map((s) => ({ id: s.id, label: s.label || s.title })),
    { id: 'contact', label: 'Contact' },
  ];
};

/** Chapter number and heading for a section, so reordering, hiding and renaming flow through automatically. */
export const useChapter = (id: string, fallbackTitle: string): { no: string; title: string; cfg?: SectionConfig } => {
  const { data } = usePortfolio();
  const visible = data.sections.filter((s) => s.visible);
  const i = visible.findIndex((s) => s.id === id);
  const cfg = visible[i];
  return {
    no: pad(i === -1 ? visible.length + 1 : i + 1),
    title: cfg?.title || fallbackTitle,
    cfg,
  };
};

import React, { useState } from 'react';
import { ArrowDown, ArrowUp, ChevronDown, Eye, EyeOff, Plus, Trash2 } from 'lucide-react';
import { usePortfolio } from '../../context/usePortfolio';
import type { CustomItem, SectionConfig, SectionLayout } from '../../types/portfolio';

const input =
  'w-full px-3 py-2 rounded-lg bg-[#050508]/90 border border-white/12 text-sm text-white placeholder-[#64748b] focus:outline-none focus:border-[var(--accent-bright)] transition';
const label = 'block text-xs font-semibold text-[#94a3b8] mb-1';
const iconBtn =
  'grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/5 text-white transition hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer';

const KIND_NAME: Record<SectionConfig['kind'], string> = {
  about: 'About',
  skills: 'Skills',
  experience: 'Experience',
  projects: 'Projects',
  education: 'Education + certificates',
  awards: 'Recognition',
  custom: 'Your section',
};

const CUSTOM_LAYOUTS: { id: SectionLayout; name: string; hint: string }[] = [
  { id: 'text', name: 'Text', hint: 'A heading and a paragraph' },
  { id: 'cards', name: 'Cards', hint: 'A grid of cards with title, text and link' },
  { id: 'list', name: 'List', hint: 'Simple rows, one per item' },
];

const uid = () => Math.random().toString(36).slice(2, 8);
const slug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'section';

export const SectionsEditor: React.FC = () => {
  const { data, updateData } = usePortfolio();
  const sections = data.sections;
  const [open, setOpen] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState('');
  const [newLayout, setNewLayout] = useState<SectionLayout>('text');

  const patch = (id: string, change: Partial<SectionConfig>) =>
    updateData((p) => ({ ...p, sections: p.sections.map((s) => (s.id === id ? { ...s, ...change } : s)) }));

  const move = (i: number, dir: -1 | 1) =>
    updateData((p) => {
      const list = [...p.sections];
      const j = i + dir;
      if (j < 0 || j >= list.length) return p;
      [list[i], list[j]] = [list[j], list[i]];
      return { ...p, sections: list };
    });

  const remove = (id: string) => {
    if (!window.confirm('Delete this section and its content?')) return;
    updateData((p) => ({ ...p, sections: p.sections.filter((s) => s.id !== id) }));
  };

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    const title = newTitle.trim();
    if (!title) return;
    const id = `${slug(title)}-${uid()}`;
    updateData((p) => ({
      ...p,
      sections: [
        ...p.sections,
        { id, kind: 'custom', label: title, title, visible: true, layout: newLayout, body: '', items: newLayout === 'text' ? [] : [{ id: uid(), title: 'First item', text: 'Describe it here.' }] },
      ],
    }));
    setNewTitle('');
    setOpen(id);
  };

  const setItem = (sid: string, iid: string, change: Partial<CustomItem>) =>
    updateData((p) => ({
      ...p,
      sections: p.sections.map((s) => (s.id === sid ? { ...s, items: (s.items ?? []).map((it) => (it.id === iid ? { ...it, ...change } : it)) } : s)),
    }));

  return (
    <div className="space-y-6">
      <div>
        <h3 className="font-display font-bold text-xl text-white">Sections &amp; layout</h3>
        <p className="mt-1 text-sm text-[#94a3b8]">
          Everything on your page, top to bottom. Use the arrows to reorder, the eye to show or hide, and the name boxes to rename.
          Changes appear on the site instantly. The intro stays at the top and Contact at the bottom.
        </p>
      </div>

      <ul className="m-0 grid list-none gap-3 p-0">
        {sections.map((s, i) => {
          const isOpen = open === s.id;
          return (
            <li key={s.id} className={`rounded-2xl border border-white/10 bg-white/[0.03] ${s.visible ? '' : 'opacity-60'}`}>
              <div className="flex flex-wrap items-center gap-2 p-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-xs font-bold text-white" style={{ backgroundColor: 'color-mix(in srgb, var(--accent) 30%, transparent)' }}>
                  {i + 1}
                </span>
                <div className="min-w-[8rem] flex-1">
                  <input className={input} aria-label="Menu name" value={s.label} onChange={(e) => patch(s.id, { label: e.target.value })} />
                  <p className="mt-1 text-[11px] text-[#64748b]">{KIND_NAME[s.kind]}{s.visible ? '' : ' · hidden'}</p>
                </div>
                <button className={iconBtn} onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up"><ArrowUp className="h-4 w-4" /></button>
                <button className={iconBtn} onClick={() => move(i, 1)} disabled={i === sections.length - 1} aria-label="Move down"><ArrowDown className="h-4 w-4" /></button>
                <button className={iconBtn} onClick={() => patch(s.id, { visible: !s.visible })} aria-label={s.visible ? 'Hide section' : 'Show section'} title={s.visible ? 'Hide' : 'Show'}>
                  {s.visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                </button>
                <button className={iconBtn} onClick={() => setOpen(isOpen ? null : s.id)} aria-expanded={isOpen} aria-label="More options">
                  <ChevronDown className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>
              </div>

              {isOpen && (
                <div className="grid gap-4 border-t border-white/10 p-4">
                  <div>
                    <label className={label}>Heading shown on the page</label>
                    <input className={input} value={s.title} onChange={(e) => patch(s.id, { title: e.target.value })} />
                  </div>

                  {s.kind === 'projects' && (
                    <div>
                      <span className={label}>Layout</span>
                      <div className="flex flex-wrap gap-2">
                        {([['reel', 'Side scroll'], ['grid', 'Grid']] as const).map(([id, name]) => (
                          <button key={id} onClick={() => patch(s.id, { layout: id })} className={`rounded-lg border px-3 py-2 text-sm cursor-pointer ${((s.layout ?? 'reel') === id) ? 'border-[var(--accent-bright)] text-white bg-white/10' : 'border-white/10 text-[#94a3b8]'}`}>
                            {name}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {s.kind !== 'custom' && (
                    <p className="text-xs text-[#94a3b8]">
                      The content of this section is edited in its own tab on the left ({KIND_NAME[s.kind]}).
                    </p>
                  )}

                  {s.kind === 'custom' && (
                    <>
                      <div>
                        <span className={label}>Layout</span>
                        <div className="grid gap-2 sm:grid-cols-3">
                          {CUSTOM_LAYOUTS.map((l) => (
                            <button key={l.id} onClick={() => patch(s.id, { layout: l.id })} className={`rounded-lg border p-3 text-left cursor-pointer ${((s.layout ?? 'text') === l.id) ? 'border-[var(--accent-bright)] bg-white/10' : 'border-white/10'}`}>
                              <span className="block text-sm font-semibold text-white">{l.name}</span>
                              <span className="block text-xs text-[#94a3b8]">{l.hint}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <label className={label}>Text under the heading</label>
                        <textarea rows={4} className={input} value={s.body ?? ''} onChange={(e) => patch(s.id, { body: e.target.value })} />
                      </div>

                      {(s.layout ?? 'text') !== 'text' && (
                        <div className="grid gap-3">
                          <span className={label}>Items</span>
                          {(s.items ?? []).map((it) => (
                            <div key={it.id} className="grid gap-2 rounded-xl border border-white/10 p-3">
                              <input className={input} placeholder="Title" value={it.title} onChange={(e) => setItem(s.id, it.id, { title: e.target.value })} />
                              <textarea rows={2} className={input} placeholder="Short description" value={it.text} onChange={(e) => setItem(s.id, it.id, { text: e.target.value })} />
                              <div className="grid gap-2 sm:grid-cols-2">
                                <input className={input} placeholder="Link (https://…) optional" value={it.link ?? ''} onChange={(e) => setItem(s.id, it.id, { link: e.target.value })} />
                                {s.layout === 'cards' && <input className={input} placeholder="Image address optional" value={it.image ?? ''} onChange={(e) => setItem(s.id, it.id, { image: e.target.value })} />}
                              </div>
                              <button
                                className="inline-flex w-fit items-center gap-1.5 text-xs text-rose-300 hover:text-rose-200 cursor-pointer"
                                onClick={() => updateData((p) => ({ ...p, sections: p.sections.map((x) => (x.id === s.id ? { ...x, items: (x.items ?? []).filter((y) => y.id !== it.id) } : x)) }))}
                              >
                                <Trash2 className="h-3.5 w-3.5" /> Remove item
                              </button>
                            </div>
                          ))}
                          <button
                            className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-white/15 px-3 py-2 text-sm text-white hover:bg-white/10 cursor-pointer"
                            onClick={() => updateData((p) => ({ ...p, sections: p.sections.map((x) => (x.id === s.id ? { ...x, items: [...(x.items ?? []), { id: uid(), title: '', text: '' }] } : x)) }))}
                          >
                            <Plus className="h-4 w-4" /> Add item
                          </button>
                        </div>
                      )}

                      <button className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-rose-400/30 px-3 py-2 text-sm text-rose-300 hover:bg-rose-500/10 cursor-pointer" onClick={() => remove(s.id)}>
                        <Trash2 className="h-4 w-4" /> Delete this section
                      </button>
                    </>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>

      <form onSubmit={add} className="grid gap-4 rounded-2xl border border-dashed border-white/20 p-4">
        <h4 className="font-display text-base font-bold text-white">Add a new section</h4>
        <div>
          <label className={label} htmlFor="new-section">Section name</label>
          <input id="new-section" className={input} placeholder="e.g. Testimonials, Blog, Services" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} />
        </div>
        <div>
          <span className={label}>Layout</span>
          <div className="grid gap-2 sm:grid-cols-3">
            {CUSTOM_LAYOUTS.map((l) => (
              <button type="button" key={l.id} onClick={() => setNewLayout(l.id)} className={`rounded-lg border p-3 text-left cursor-pointer ${newLayout === l.id ? 'border-[var(--accent-bright)] bg-white/10' : 'border-white/10'}`}>
                <span className="block text-sm font-semibold text-white">{l.name}</span>
                <span className="block text-xs text-[#94a3b8]">{l.hint}</span>
              </button>
            ))}
          </div>
        </div>
        <button type="submit" disabled={!newTitle.trim()} className="accent-btn inline-flex w-fit items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed">
          <Plus className="h-4 w-4" /> Add section
        </button>
      </form>
    </div>
  );
};

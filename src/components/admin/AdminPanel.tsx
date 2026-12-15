import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Lock,
  User,
  Palette,
  Briefcase,
  FolderGit2,
  Cpu,
  GraduationCap,
  Award,
  Download,
  Upload,
  RotateCcw,
  Plus,
  Trash2,
  LogOut,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import { usePortfolio } from '../../context/usePortfolio';
import { MIN_PASSWORD_LENGTH, changePassword, lockRemaining, passwordStrength } from '../../lib/auth';
import { PasswordField } from './PasswordField';
import type { PortfolioData } from '../../types/portfolio';

type TabId =
  | 'profile'
  | 'theme'
  | 'experience'
  | 'projects'
  | 'skills'
  | 'education'
  | 'awards'
  | 'backup';

const ACCENT_PRESETS = [
  { name: 'Indigo Cyan', main: '#6366f1', bright: '#22d3ee' },
  { name: 'Crimson Obsidian', main: '#e11d48', bright: '#ff2a4b' },
  { name: 'Electric Violet', main: '#7c3aed', bright: '#a78bfa' },
  { name: 'Cyber Cyan', main: '#0891b2', bright: '#22d3ee' },
  { name: 'Emerald Matrix', main: '#059669', bright: '#34d399' },
  { name: 'Solar Amber', main: '#d97706', bright: '#fbbf24' },
];

const inputCls =
  'w-full px-3.5 py-2.5 rounded-xl bg-[#050508]/90 border border-white/12 text-sm text-white placeholder-[#64748b] focus:outline-none focus:border-[var(--accent-bright)] transition';
const labelCls = 'block font-mono-label text-xs uppercase tracking-wider text-[#94a3b8] mb-1.5';

export const AdminPanel: React.FC = () => {
  const {
    data,
    updateData,
    replaceAllData,
    resetToDefaults,
    isAdminOpen,
    setIsAdminOpen,
    isAuthenticated,
    loginAdmin,
    logoutAdmin,
    lastSavedToast,
  } = usePortfolio();

  const [tab, setTab] = useState<TabId>('profile');
  const [emailInput, setEmailInput] = useState('');
  const [passInput, setPassInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [busy, setBusy] = useState(false);
  const [capsOn, setCapsOn] = useState(false);
  const [lockMs, setLockMs] = useState(() => lockRemaining());
  const [shakeKey, setShakeKey] = useState(0);
  const [curPw, setCurPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [pwMsg, setPwMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [importError, setImportError] = useState('');

  useEffect(() => {
    if (lockMs <= 0) return;
    const t = window.setInterval(() => setLockMs(lockRemaining()), 500);
    return () => window.clearInterval(t);
  }, [lockMs]);

  if (!isAdminOpen) return null;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy || lockMs > 0) return;
    setBusy(true);
    setAuthError('');
    const res = await loginAdmin(emailInput, passInput);
    setBusy(false);
    if (res.ok) {
      setPassInput('');
      setEmailInput('');
    } else {
      setPassInput('');
      setAuthError(res.error);
      setShakeKey((k) => k + 1);
      setLockMs(lockRemaining());
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPw !== confirmPw) return setPwMsg({ ok: false, text: 'New passwords do not match.' });
    const res = await changePassword(curPw, newPw);
    if (res.ok) {
      setCurPw(''); setNewPw(''); setConfirmPw('');
      setPwMsg({ ok: true, text: 'Password updated for this browser.' });
    } else {
      setPwMsg({ ok: false, text: res.error ?? 'Could not update password.' });
    }
  };

  const strength = passwordStrength(newPw);

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `prashanth-portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as PortfolioData;
        if (!parsed.profile || !parsed.experience) {
          setImportError('Invalid portfolio JSON structure.');
          return;
        }
        replaceAllData(parsed);
        setImportError('');
      } catch {
        setImportError('Could not parse JSON file.');
      }
    };
    reader.readAsText(file);
  };

  const tabs: { id: TabId; label: string; icon: React.ReactNode }[] = [
    { id: 'profile', label: 'Profile & Hero', icon: <User className="w-4 h-4" /> },
    { id: 'theme', label: '3D & Theme', icon: <Palette className="w-4 h-4" /> },
    { id: 'experience', label: 'Experience', icon: <Briefcase className="w-4 h-4" /> },
    { id: 'projects', label: 'Projects', icon: <FolderGit2 className="w-4 h-4" /> },
    { id: 'skills', label: 'Skills', icon: <Cpu className="w-4 h-4" /> },
    { id: 'education', label: 'Edu & Certs', icon: <GraduationCap className="w-4 h-4" /> },
    { id: 'awards', label: 'Patents & STEM', icon: <Award className="w-4 h-4" /> },
    { id: 'backup', label: 'Backup & Security', icon: <ShieldCheck className="w-4 h-4" /> },
  ];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/80 backdrop-blur-lg flex items-center justify-center p-2 sm:p-5"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 16 }}
          className="glass-panel border border-white/15 rounded-3xl w-full max-w-6xl h-[92vh] flex flex-col overflow-hidden shadow-2xl"
        >
          {/* Top Bar */}
          <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-white/10 bg-[#0b0b10]/80">
            <div className="flex items-center gap-3">
              <span
                className="w-8 h-8 rounded-lg flex items-center justify-center font-display font-bold text-xs text-white"
                style={{ backgroundColor: 'var(--accent)' }}
              >
                {data.profile.monogram || 'PB'}
              </span>
              <div>
                <h2 className="font-display font-bold text-base sm:text-lg text-white leading-tight">
                  Dynamic Portfolio Admin CMS
                </h2>
                <div className="flex items-center gap-2 font-mono-label text-xs uppercase tracking-wider text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  Live Local Sync Active
                  {lastSavedToast && (
                    <span className="text-white/80 ml-2 inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                      {lastSavedToast}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {isAuthenticated && (
                <button
                  onClick={logoutAdmin}
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono-label text-[#cbd5e1] hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Lock
                </button>
              )}
              <button
                onClick={() => (isAuthenticated ? logoutAdmin() : setIsAdminOpen(false))}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white border border-white/10 cursor-pointer"
                aria-label="Close Admin Panel"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Auth Screen */}
          {!isAuthenticated ? (
            <div className="flex-1 flex items-center justify-center p-6">
              <motion.form
                key={shakeKey}
                onSubmit={handleLogin}
                animate={shakeKey ? { x: [0, -10, 10, -8, 8, -4, 0] } : undefined}
                transition={{ duration: 0.45 }}
                autoComplete="on"
                className="w-full max-w-md glass-panel rounded-3xl p-8 border border-white/15 space-y-5"
              >
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center text-white mx-auto"
                  style={{ backgroundColor: 'var(--accent)', boxShadow: '0 0 24px var(--accent-glow)' }}
                >
                  <Lock className="w-5 h-5" />
                </div>
                <div className="text-center">
                  <h3 className="font-display font-bold text-2xl text-white">Admin Sign In</h3>
                  <p className="text-sm text-[#94a3b8] mt-1">Authorised access only. Sessions expire after 30 minutes of inactivity.</p>
                </div>
                <div>
                  <label htmlFor="admin-email" className={labelCls}>Email</label>
                  <input
                    id="admin-email"
                    type="email"
                    name="email"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="you@example.com"
                    autoComplete="username"
                    autoCapitalize="off"
                    spellCheck={false}
                    disabled={busy || lockMs > 0}
                    className={inputCls}
                    autoFocus
                    required
                  />
                </div>
                <PasswordField
                  label="Password"
                  value={passInput}
                  onChange={setPassInput}
                  placeholder="Enter your password"
                  disabled={busy || lockMs > 0}
                  onCapsLock={setCapsOn}
                />
                {capsOn && <p className="text-xs text-amber-400 -mt-2">Caps Lock is on.</p>}
                {lockMs > 0 ? (
                  <p role="alert" className="text-xs text-rose-400">
                    Too many failed attempts. Try again in {Math.floor(lockMs / 60000)}:{String(Math.ceil((lockMs % 60000) / 1000) % 60).padStart(2, '0')}.
                  </p>
                ) : (
                  authError && <p role="alert" className="text-xs text-rose-400">{authError}</p>
                )}
                <button
                  type="submit"
                  disabled={busy || lockMs > 0 || !emailInput || !passInput}
                  className="accent-btn w-full py-3 rounded-xl font-medium text-sm cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {busy ? 'Verifying…' : 'Sign in'}
                </button>
              </motion.form>
            </div>
          ) : (
            <div className="flex-1 flex flex-col md:flex-row min-h-0">
              {/* Sidebar */}
              <aside className="md:w-60 border-b md:border-b-0 md:border-r border-white/10 p-3 flex md:flex-col gap-1 overflow-x-auto bg-[#08080c]/70">
                {tabs.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setTab(item.id)}
                    className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm whitespace-nowrap transition cursor-pointer ${
                      tab === item.id
                        ? 'text-white border border-[var(--accent-bright)]'
                        : 'text-[#94a3b8] hover:text-white hover:bg-white/5 border border-transparent'
                    }`}
                    style={
                      tab === item.id
                        ? { backgroundColor: 'color-mix(in srgb, var(--accent) 18%, transparent)' }
                        : undefined
                    }
                  >
                    {item.icon}
                    {item.label}
                  </button>
                ))}
              </aside>

              {/* Editor Workspace */}
              <div className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-6">
                {tab === 'profile' && (
                  <div className="space-y-5">
                    <h3 className="font-display font-bold text-xl text-white">Profile & Hero Identity</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className={labelCls}>Full Name</label>
                        <input
                          className={inputCls}
                          value={data.profile.name}
                          onChange={(e) =>
                            updateData((p) => ({ ...p, profile: { ...p.profile, name: e.target.value } }))
                          }
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Monogram (2 chars)</label>
                        <input
                          className={inputCls}
                          maxLength={3}
                          value={data.profile.monogram}
                          onChange={(e) =>
                            updateData((p) => ({ ...p, profile: { ...p.profile, monogram: e.target.value } }))
                          }
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className={labelCls}>Hero Eyebrow Badge</label>
                        <input
                          className={inputCls}
                          value={data.profile.eyebrow}
                          onChange={(e) =>
                            updateData((p) => ({ ...p, profile: { ...p.profile, eyebrow: e.target.value } }))
                          }
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className={labelCls}>Headline Role Title</label>
                        <input
                          className={inputCls}
                          value={data.profile.title}
                          onChange={(e) =>
                            updateData((p) => ({ ...p, profile: { ...p.profile, title: e.target.value } }))
                          }
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className={labelCls}>Bio Summary</label>
                        <textarea
                          rows={3}
                          className={inputCls}
                          value={data.profile.bio}
                          onChange={(e) =>
                            updateData((p) => ({ ...p, profile: { ...p.profile, bio: e.target.value } }))
                          }
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Email</label>
                        <input
                          className={inputCls}
                          value={data.profile.email}
                          onChange={(e) =>
                            updateData((p) => ({ ...p, profile: { ...p.profile, email: e.target.value } }))
                          }
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Phone</label>
                        <input
                          className={inputCls}
                          value={data.profile.phone}
                          onChange={(e) =>
                            updateData((p) => ({ ...p, profile: { ...p.profile, phone: e.target.value } }))
                          }
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Location</label>
                        <input
                          className={inputCls}
                          value={data.profile.location}
                          onChange={(e) =>
                            updateData((p) => ({ ...p, profile: { ...p.profile, location: e.target.value } }))
                          }
                        />
                      </div>
                      <div>
                        <label className={labelCls}>GitHub URL</label>
                        <input
                          className={inputCls}
                          value={data.profile.githubUrl}
                          onChange={(e) =>
                            updateData((p) => ({ ...p, profile: { ...p.profile, githubUrl: e.target.value } }))
                          }
                        />
                      </div>
                      <div>
                        <label className={labelCls}>GitHub Handle</label>
                        <input
                          className={inputCls}
                          value={data.profile.githubHandle}
                          onChange={(e) =>
                            updateData((p) => ({ ...p, profile: { ...p.profile, githubHandle: e.target.value } }))
                          }
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Second GitHub URL (optional)</label>
                        <input
                          className={inputCls}
                          value={data.profile.githubUrl2 ?? ''}
                          onChange={(e) =>
                            updateData((p) => ({ ...p, profile: { ...p.profile, githubUrl2: e.target.value } }))
                          }
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Second GitHub Handle</label>
                        <input
                          className={inputCls}
                          value={data.profile.githubHandle2 ?? ''}
                          onChange={(e) =>
                            updateData((p) => ({ ...p, profile: { ...p.profile, githubHandle2: e.target.value } }))
                          }
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className={labelCls}>Orbit Tech Badges (comma-separated, up to 6)</label>
                        <input
                          className={inputCls}
                          value={data.profile.orbitBadges.join(', ')}
                          onChange={(e) =>
                            updateData((p) => ({
                              ...p,
                              profile: {
                                ...p.profile,
                                orbitBadges: e.target.value
                                  .split(',')
                                  .map((s) => s.trim())
                                  .filter(Boolean),
                              },
                            }))
                          }
                        />
                      </div>
                    </div>

                    <div className="pt-4 border-t border-white/10 space-y-3">
                      <h4 className="font-display font-semibold text-base text-white">Hero Impact Metrics</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {data.profile.heroStats.map((st, idx) => (
                          <div key={st.id} className="p-3 rounded-xl bg-white/[0.03] border border-white/10 space-y-2">
                            <input
                              className={inputCls}
                              value={st.value}
                              onChange={(e) =>
                                updateData((p) => {
                                  const next = [...p.profile.heroStats];
                                  next[idx] = { ...next[idx], value: e.target.value };
                                  return { ...p, profile: { ...p.profile, heroStats: next } };
                                })
                              }
                            />
                            <input
                              className={inputCls}
                              value={st.label}
                              onChange={(e) =>
                                updateData((p) => {
                                  const next = [...p.profile.heroStats];
                                  next[idx] = { ...next[idx], label: e.target.value };
                                  return { ...p, profile: { ...p.profile, heroStats: next } };
                                })
                              }
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {tab === 'theme' && (
                  <div className="space-y-6">
                    <h3 className="font-display font-bold text-xl text-white">3D Scene & Accent Theme</h3>

                    <div>
                      <label className={labelCls}>Appearance Mode</label>
                      <div className="grid grid-cols-2 gap-3 max-w-md">
                        {([
                          { id: 'dark', label: 'Crimson Obsidian (Dark)', swatch: '#050508' },
                          { id: 'light', label: 'Warm Peach (Light)', swatch: '#ffe4d1' },
                        ] as const).map((m) => (
                          <button
                            key={m.id}
                            onClick={() =>
                              updateData((p) => ({
                                ...p,
                                theme: { ...p.theme, colorMode: m.id },
                              }))
                            }
                            className={`p-3 rounded-xl border text-left flex items-center gap-3 transition cursor-pointer ${
                              data.theme.colorMode === m.id
                                ? 'border-[var(--accent-bright)] bg-white/10'
                                : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.07]'
                            }`}
                          >
                            <span
                              className="w-7 h-7 rounded-lg border border-white/20 shrink-0"
                              style={{ backgroundColor: m.swatch }}
                            />
                            <span className="text-xs font-mono-label text-white">{m.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className={labelCls}>Color Theme Presets</label>
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                        {ACCENT_PRESETS.map((preset) => (
                          <button
                            key={preset.name}
                            onClick={() =>
                              updateData((p) => ({
                                ...p,
                                theme: {
                                  ...p.theme,
                                  accentHex: preset.main,
                                  accentBrightHex: preset.bright,
                                },
                              }))
                            }
                            className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                              data.theme.accentHex === preset.main
                                ? 'border-white bg-white/10'
                                : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.07]'
                            }`}
                          >
                            <div
                              className="w-full h-6 rounded-lg mb-2"
                              style={{ backgroundColor: preset.main }}
                            />
                            <div className="text-xs font-mono-label text-white leading-tight">
                              {preset.name}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className={labelCls}>Custom Primary Accent</label>
                        <input
                          type="color"
                          className="w-full h-11 rounded-xl bg-[#050508] border border-white/15 cursor-pointer"
                          value={data.theme.accentHex}
                          onChange={(e) =>
                            updateData((p) => ({
                              ...p,
                              theme: {
                                ...p.theme,
                                accentHex: e.target.value,
                                accentBrightHex: e.target.value,
                              },
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label className={labelCls}>3D Rotation Speed ({data.theme.rotationSpeed.toFixed(1)}x)</label>
                        <input
                          type="range"
                          min="0"
                          max="3"
                          step="0.1"
                          value={data.theme.rotationSpeed}
                          onChange={(e) =>
                            updateData((p) => ({
                              ...p,
                              theme: { ...p.theme, rotationSpeed: Number(e.target.value) },
                            }))
                          }
                          className="w-full mt-3 accent-[var(--accent)]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className={labelCls}>Active Hero Portrait</label>
                      <div className="grid grid-cols-2 gap-4 max-w-md">
                        {(['hero', 'bw'] as const).map((mode) => (
                          <button
                            key={mode}
                            onClick={() =>
                              updateData((p) => ({
                                ...p,
                                theme: { ...p.theme, activePortrait: mode },
                              }))
                            }
                            className={`rounded-2xl p-2 border transition cursor-pointer ${
                              data.theme.activePortrait === mode
                                ? 'border-[var(--accent-bright)] bg-white/10'
                                : 'border-white/10 bg-white/[0.03]'
                            }`}
                          >
                            <img
                              src={mode === 'hero' ? '/images/prashanth-hero.jpg' : '/images/prashanth-bw.jpg'}
                              alt={mode}
                              className="w-full h-36 object-cover object-top rounded-xl mb-2"
                            />
                            <div className="text-xs font-mono-label text-white">
                              {mode === 'hero' ? 'Red Polo Studio' : 'B&W Editorial'}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-3 pt-2">
                      {[
                        { key: 'enable3DParticles', label: 'Enable 3D Particle Nebula' },
                        { key: 'enableOrbitalRings', label: 'Enable 3D Orbital Wireframe Rings' },
                        { key: 'showAvailabilityBadge', label: 'Show Availability Pulse Badge in Hero' },
                      ].map((toggle) => (
                        <label
                          key={toggle.key}
                          className="flex items-center justify-between p-3.5 rounded-xl bg-white/[0.03] border border-white/10 cursor-pointer"
                        >
                          <span className="text-sm text-white">{toggle.label}</span>
                          <input
                            type="checkbox"
                            checked={data.theme[toggle.key as 'enable3DParticles']}
                            onChange={(e) =>
                              updateData((p) => ({
                                ...p,
                                theme: { ...p.theme, [toggle.key]: e.target.checked },
                              }))
                            }
                            className="w-4 h-4 accent-[var(--accent)]"
                          />
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                {tab === 'experience' && (
                  <div className="space-y-5">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display font-bold text-xl text-white">Experience Entries</h3>
                      <button
                        onClick={() =>
                          updateData((p) => ({
                            ...p,
                            experience: [
                              {
                                id: `exp-${Date.now()}`,
                                company: 'New Company',
                                role: 'Role Title',
                                period: '2025 - Present',
                                location: 'Bangalore, India',
                                highlights: ['Describe key impact and achievements here.'],
                                tags: ['React.js', 'Python'],
                              },
                              ...p.experience,
                            ],
                          }))
                        }
                        className="accent-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        Add Role
                      </button>
                    </div>

                    {data.experience.map((exp, idx) => (
                      <div key={exp.id} className="p-4 sm:p-5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="font-mono-label text-xs text-white/60">#{idx + 1}</span>
                          <button
                            onClick={() =>
                              updateData((p) => ({
                                ...p,
                                experience: p.experience.filter((x) => x.id !== exp.id),
                              }))
                            }
                            className="text-rose-400 hover:text-rose-300 text-xs inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Delete
                          </button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <input
                            className={inputCls}
                            placeholder="Company"
                            value={exp.company}
                            onChange={(e) =>
                              updateData((p) => {
                                const next = [...p.experience];
                                next[idx] = { ...next[idx], company: e.target.value };
                                return { ...p, experience: next };
                              })
                            }
                          />
                          <input
                            className={inputCls}
                            placeholder="Role"
                            value={exp.role}
                            onChange={(e) =>
                              updateData((p) => {
                                const next = [...p.experience];
                                next[idx] = { ...next[idx], role: e.target.value };
                                return { ...p, experience: next };
                              })
                            }
                          />
                          <input
                            className={inputCls}
                            placeholder="Period"
                            value={exp.period}
                            onChange={(e) =>
                              updateData((p) => {
                                const next = [...p.experience];
                                next[idx] = { ...next[idx], period: e.target.value };
                                return { ...p, experience: next };
                              })
                            }
                          />
                          <input
                            className={inputCls}
                            placeholder="Tags (comma-separated)"
                            value={exp.tags.join(', ')}
                            onChange={(e) =>
                              updateData((p) => {
                                const next = [...p.experience];
                                next[idx] = {
                                  ...next[idx],
                                  tags: e.target.value
                                    .split(',')
                                    .map((s) => s.trim())
                                    .filter(Boolean),
                                };
                                return { ...p, experience: next };
                              })
                            }
                          />
                        </div>
                        <textarea
                          rows={3}
                          className={inputCls}
                          placeholder="One bullet per line"
                          value={exp.highlights.join('\n')}
                          onChange={(e) =>
                            updateData((p) => {
                              const next = [...p.experience];
                              next[idx] = {
                                ...next[idx],
                                highlights: e.target.value.split('\n'),
                              };
                              return { ...p, experience: next };
                            })
                          }
                        />
                      </div>
                    ))}
                  </div>
                )}

                {tab === 'projects' && (
                  <div className="space-y-5">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display font-bold text-xl text-white">Technical Projects</h3>
                      <button
                        onClick={() =>
                          updateData((p) => ({
                            ...p,
                            projects: [
                              {
                                id: `proj-${Date.now()}`,
                                title: 'New 3D / AI Project',
                                period: '2025',
                                category: 'Full-Stack / AI',
                                summary: 'Brief project summary.',
                                highlights: ['Add engineering highlight here.'],
                                tech: ['React.js', 'Python'],
                                metricBadge: 'Live Demo',
                                githubUrl: p.profile.githubUrl,
                              },
                              ...p.projects,
                            ],
                          }))
                        }
                        className="accent-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        Add Project
                      </button>
                    </div>

                    {data.projects.map((proj, idx) => (
                      <div key={proj.id} className="p-4 sm:p-5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="font-mono-label text-xs text-white/60">Project #{idx + 1}</span>
                          <button
                            onClick={() =>
                              updateData((p) => ({
                                ...p,
                                projects: p.projects.filter((x) => x.id !== proj.id),
                              }))
                            }
                            className="text-rose-400 hover:text-rose-300 text-xs inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Delete
                          </button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <input
                            className={`${inputCls} sm:col-span-2`}
                            placeholder="Project Title"
                            value={proj.title}
                            onChange={(e) =>
                              updateData((p) => {
                                const next = [...p.projects];
                                next[idx] = { ...next[idx], title: e.target.value };
                                return { ...p, projects: next };
                              })
                            }
                          />
                          <input
                            className={inputCls}
                            placeholder="Category"
                            value={proj.category}
                            onChange={(e) =>
                              updateData((p) => {
                                const next = [...p.projects];
                                next[idx] = { ...next[idx], category: e.target.value };
                                return { ...p, projects: next };
                              })
                            }
                          />
                          <input
                            className={inputCls}
                            placeholder="Metric Badge (e.g. 80% Precision)"
                            value={proj.metricBadge}
                            onChange={(e) =>
                              updateData((p) => {
                                const next = [...p.projects];
                                next[idx] = { ...next[idx], metricBadge: e.target.value };
                                return { ...p, projects: next };
                              })
                            }
                          />
                          <input
                            className={inputCls}
                            placeholder="GitHub URL"
                            value={proj.githubUrl}
                            onChange={(e) =>
                              updateData((p) => {
                                const next = [...p.projects];
                                next[idx] = { ...next[idx], githubUrl: e.target.value };
                                return { ...p, projects: next };
                              })
                            }
                          />
                          <input
                            className={inputCls}
                            placeholder="Live Site URL (optional)"
                            value={proj.liveUrl ?? ''}
                            onChange={(e) =>
                              updateData((p) => {
                                const next = [...p.projects];
                                next[idx] = { ...next[idx], liveUrl: e.target.value || undefined };
                                return { ...p, projects: next };
                              })
                            }
                          />
                          <input
                            className={inputCls}
                            placeholder="Tech stack (comma-separated)"
                            value={proj.tech.join(', ')}
                            onChange={(e) =>
                              updateData((p) => {
                                const next = [...p.projects];
                                next[idx] = {
                                  ...next[idx],
                                  tech: e.target.value
                                    .split(',')
                                    .map((s) => s.trim())
                                    .filter(Boolean),
                                };
                                return { ...p, projects: next };
                              })
                            }
                          />
                        </div>
                        <textarea
                          rows={2}
                          className={inputCls}
                          placeholder="Short Summary"
                          value={proj.summary}
                          onChange={(e) =>
                            updateData((p) => {
                              const next = [...p.projects];
                              next[idx] = { ...next[idx], summary: e.target.value };
                              return { ...p, projects: next };
                            })
                          }
                        />
                        <textarea
                          rows={3}
                          className={inputCls}
                          placeholder="Highlights (one per line)"
                          value={proj.highlights.join('\n')}
                          onChange={(e) =>
                            updateData((p) => {
                              const next = [...p.projects];
                              next[idx] = { ...next[idx], highlights: e.target.value.split('\n') };
                              return { ...p, projects: next };
                            })
                          }
                        />
                      </div>
                    ))}
                  </div>
                )}

                {tab === 'skills' && (
                  <div className="space-y-5">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display font-bold text-xl text-white">Skill Categories</h3>
                      <button
                        onClick={() =>
                          updateData((p) => ({
                            ...p,
                            skillCategories: [
                              ...p.skillCategories,
                              {
                                id: `skill-${Date.now()}`,
                                title: 'New Category',
                                description: 'Tools and technologies.',
                                skills: ['Skill 1', 'Skill 2'],
                              },
                            ],
                          }))
                        }
                        className="accent-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        Add Category
                      </button>
                    </div>
                    {data.skillCategories.map((cat, idx) => (
                      <div key={cat.id} className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3">
                        <div className="flex justify-between">
                          <input
                            className={`${inputCls} max-w-xs`}
                            value={cat.title}
                            onChange={(e) =>
                              updateData((p) => {
                                const next = [...p.skillCategories];
                                next[idx] = { ...next[idx], title: e.target.value };
                                return { ...p, skillCategories: next };
                              })
                            }
                          />
                          <button
                            onClick={() =>
                              updateData((p) => ({
                                ...p,
                                skillCategories: p.skillCategories.filter((x) => x.id !== cat.id),
                              }))
                            }
                            className="text-rose-400 text-xs cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                        <input
                          className={inputCls}
                          placeholder="Skills (comma-separated)"
                          value={cat.skills.join(', ')}
                          onChange={(e) =>
                            updateData((p) => {
                              const next = [...p.skillCategories];
                              next[idx] = {
                                ...next[idx],
                                skills: e.target.value
                                  .split(',')
                                  .map((s) => s.trim())
                                  .filter(Boolean),
                              };
                              return { ...p, skillCategories: next };
                            })
                          }
                        />
                      </div>
                    ))}
                  </div>
                )}

                {tab === 'education' && (
                  <div className="space-y-6">
                    <h3 className="font-display font-bold text-xl text-white">Education & Certifications</h3>
                    <div className="space-y-3">
                      {data.education.map((edu, idx) => (
                        <div key={edu.id} className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <input
                            className={inputCls}
                            value={edu.degree}
                            onChange={(e) =>
                              updateData((p) => {
                                const next = [...p.education];
                                next[idx] = { ...next[idx], degree: e.target.value };
                                return { ...p, education: next };
                              })
                            }
                          />
                          <input
                            className={inputCls}
                            value={edu.institution}
                            onChange={(e) =>
                              updateData((p) => {
                                const next = [...p.education];
                                next[idx] = { ...next[idx], institution: e.target.value };
                                return { ...p, education: next };
                              })
                            }
                          />
                          <input
                            className={inputCls}
                            value={edu.period}
                            onChange={(e) =>
                              updateData((p) => {
                                const next = [...p.education];
                                next[idx] = { ...next[idx], period: e.target.value };
                                return { ...p, education: next };
                              })
                            }
                          />
                          <input
                            className={inputCls}
                            value={edu.score}
                            onChange={(e) =>
                              updateData((p) => {
                                const next = [...p.education];
                                next[idx] = { ...next[idx], score: e.target.value };
                                return { ...p, education: next };
                              })
                            }
                          />
                        </div>
                      ))}
                    </div>

                    <div className="pt-4 border-t border-white/10 space-y-3">
                      <div className="flex justify-between items-center">
                        <h4 className="font-display font-semibold text-base text-white">Certifications</h4>
                        <button
                          onClick={() =>
                            updateData((p) => ({
                              ...p,
                              certifications: [
                                ...p.certifications,
                                { id: `cert-${Date.now()}`, title: 'New Certification', issuer: 'Issuer', date: '2025' },
                              ],
                            }))
                          }
                          className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-white cursor-pointer"
                        >
                          + Add Cert
                        </button>
                      </div>
                      {data.certifications.map((cert, idx) => (
                        <div key={cert.id} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                          <input
                            className={inputCls}
                            value={cert.title}
                            onChange={(e) =>
                              updateData((p) => {
                                const next = [...p.certifications];
                                next[idx] = { ...next[idx], title: e.target.value };
                                return { ...p, certifications: next };
                              })
                            }
                          />
                          <input
                            className={inputCls}
                            value={cert.issuer}
                            onChange={(e) =>
                              updateData((p) => {
                                const next = [...p.certifications];
                                next[idx] = { ...next[idx], issuer: e.target.value };
                                return { ...p, certifications: next };
                              })
                            }
                          />
                          <input
                            className={inputCls}
                            value={cert.date}
                            onChange={(e) =>
                              updateData((p) => {
                                const next = [...p.certifications];
                                next[idx] = { ...next[idx], date: e.target.value };
                                return { ...p, certifications: next };
                              })
                            }
                          />
                          <input
                            className={inputCls}
                            placeholder="Credential URL (https://…)"
                            value={cert.url ?? ''}
                            onChange={(e) =>
                              updateData((p) => {
                                const next = [...p.certifications];
                                next[idx] = { ...next[idx], url: e.target.value };
                                return { ...p, certifications: next };
                              })
                            }
                          />
                          <input
                            className={inputCls}
                            placeholder="Badge image URL (optional)"
                            value={cert.image ?? ''}
                            onChange={(e) =>
                              updateData((p) => {
                                const next = [...p.certifications];
                                next[idx] = { ...next[idx], image: e.target.value };
                                return { ...p, certifications: next };
                              })
                            }
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {tab === 'awards' && (
                  <div className="space-y-6">
                    <h3 className="font-display font-bold text-xl text-white">Patents, Copyright & Volunteer Impact</h3>
                    {data.awards.map((award, idx) => (
                      <div key={award.id} className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3">
                        <input
                          className={inputCls}
                          value={award.title}
                          onChange={(e) =>
                            updateData((p) => {
                              const next = [...p.awards];
                              next[idx] = { ...next[idx], title: e.target.value };
                              return { ...p, awards: next };
                            })
                          }
                        />
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <input
                            className={inputCls}
                            value={award.regNumber}
                            onChange={(e) =>
                              updateData((p) => {
                                const next = [...p.awards];
                                next[idx] = { ...next[idx], regNumber: e.target.value };
                                return { ...p, awards: next };
                              })
                            }
                          />
                          <input
                            className={inputCls}
                            value={award.organization}
                            onChange={(e) =>
                              updateData((p) => {
                                const next = [...p.awards];
                                next[idx] = { ...next[idx], organization: e.target.value };
                                return { ...p, awards: next };
                              })
                            }
                          />
                        </div>
                        <textarea
                          rows={2}
                          className={inputCls}
                          value={award.description}
                          onChange={(e) =>
                            updateData((p) => {
                              const next = [...p.awards];
                              next[idx] = { ...next[idx], description: e.target.value };
                              return { ...p, awards: next };
                            })
                          }
                        />
                      </div>
                    ))}
                  </div>
                )}

                {tab === 'backup' && (
                  <div className="space-y-6">
                    <h3 className="font-display font-bold text-xl text-white">Backup, Import & Admin Security</h3>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <button
                        onClick={handleExport}
                        className="p-4 rounded-2xl glass-panel glass-panel-hover flex flex-col items-start gap-2 cursor-pointer"
                      >
                        <Download className="w-5 h-5" style={{ color: 'var(--accent-bright)' }} />
                        <div className="font-semibold text-sm text-white">Export JSON Backup</div>
                        <div className="text-xs text-[#94a3b8]">Save your entire dynamic portfolio configuration.</div>
                      </button>

                      <label className="p-4 rounded-2xl glass-panel glass-panel-hover flex flex-col items-start gap-2 cursor-pointer">
                        <Upload className="w-5 h-5" style={{ color: 'var(--accent-bright)' }} />
                        <div className="font-semibold text-sm text-white">Import JSON Backup</div>
                        <div className="text-xs text-[#94a3b8]">Restore from a previously saved portfolio JSON.</div>
                        <input type="file" accept="application/json" onChange={handleImport} className="hidden" />
                      </label>

                      <button
                        onClick={resetToDefaults}
                        className="p-4 rounded-2xl glass-panel glass-panel-hover flex flex-col items-start gap-2 cursor-pointer"
                      >
                        <RotateCcw className="w-5 h-5 text-amber-400" />
                        <div className="font-semibold text-sm text-white">Reset to PDF Defaults</div>
                        <div className="text-xs text-[#94a3b8]">Restore original Prashanth B resume data.</div>
                      </button>
                    </div>
                    {importError && <p className="text-xs text-rose-400">{importError}</p>}

                    <form onSubmit={handleChangePassword} className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-4 max-w-md">
                      <h4 className="font-display font-semibold text-base text-white">Change password</h4>
                      <PasswordField label="Current password" value={curPw} onChange={setCurPw} />
                      <PasswordField label="New password" value={newPw} onChange={setNewPw} autoComplete="new-password" />
                      {newPw && (
                        <div className="-mt-2">
                          <div className="flex gap-1.5">
                            {[1, 2, 3, 4].map((n) => (
                              <span key={n} className="h-1.5 flex-1 rounded-full transition-colors duration-300" style={{ backgroundColor: n <= strength.score ? (strength.score >= 3 ? '#34d399' : strength.score === 2 ? '#fbbf24' : '#f87171') : 'rgba(255,255,255,0.12)' }} />
                            ))}
                          </div>
                          <p className="mt-1 text-xs text-[#94a3b8]">{strength.label} · minimum {MIN_PASSWORD_LENGTH} characters</p>
                        </div>
                      )}
                      <PasswordField label="Confirm new password" value={confirmPw} onChange={setConfirmPw} autoComplete="new-password" />
                      {pwMsg && <p role="status" className={`text-xs ${pwMsg.ok ? 'text-emerald-400' : 'text-rose-400'}`}>{pwMsg.text}</p>}
                      <button type="submit" disabled={!curPw || !newPw || !confirmPw} className="accent-btn px-5 py-2.5 rounded-xl text-sm font-medium cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed">
                        Update password
                      </button>
                      <p className="text-xs text-[#64748b]">Stored as a salted hash in this browser only. Your original password still works on other browsers.</p>
                    </form>
                  </div>
                )}
              </div>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

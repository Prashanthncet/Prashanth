import React, { useEffect, useState, useCallback } from 'react';
import { isAdminPath } from '../lib/adminPath';
import { PortfolioContext } from './portfolio-context';
import { endSession, hasSession, startSession, touchSession, verifyLogin } from '../lib/auth';
import type { PortfolioData } from '../types/portfolio';
import { DEFAULT_PORTFOLIO_DATA, DEFAULT_SECTIONS } from '../data/defaultPortfolio';

const STORAGE_KEY = 'prashanth_3d_portfolio_v4';
const SEO_SEED_KEY = 'prashanth_seo_seed_v1';
const ACCENT_SEED_KEY = 'prashanth_accent_seed_v2';
const LINK_SEED_KEY = 'prashanth_links_seed_v1';
const PROJ_SEED_KEY = 'prashanth_projects_seed_v1';
const GH_SEED_KEY = 'prashanth_github_seed_v1';
const CERT_SEED_KEY = 'prashanth_cert_seed_v2';

/** Keep saved sections, and add any built-in section that an older save does not know about. */
function withSections(list: PortfolioData['sections'] | undefined): PortfolioData['sections'] {
  const have = Array.isArray(list) ? list : [];
  const ids = new Set(have.map((x) => x.id));
  return [...have, ...DEFAULT_SECTIONS.filter((d) => !ids.has(d.id))];
}

function loadStoredData(): PortfolioData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PORTFOLIO_DATA;
    const parsed = JSON.parse(raw) as Partial<PortfolioData> & { adminPasscode?: string };
    delete parsed.adminPasscode; // legacy plain-text passcode is no longer used
    // One-time seed: add newly published certifications to previously saved data.
    if (!localStorage.getItem(CERT_SEED_KEY) && Array.isArray(parsed.certifications)) {
      const have = new Set(parsed.certifications.map((c) => c.id));
      const added = DEFAULT_PORTFOLIO_DATA.certifications.filter((c) => !have.has(c.id));
      parsed.certifications = [...parsed.certifications, ...added].map((c) => {
        const d = DEFAULT_PORTFOLIO_DATA.certifications.find((x) => x.id === c.id);
        return d ? { ...c, url: c.url || d.url, image: c.image || d.image, issuer: c.id === 'cert-2' ? d.issuer : c.issuer } : c;
      });
      localStorage.setItem(CERT_SEED_KEY, '1');
    }
    // One-time: point the certificates and the copyright record at their Drive files.
    if (!localStorage.getItem(LINK_SEED_KEY)) {
      const fresh = DEFAULT_PORTFOLIO_DATA;
      if (Array.isArray(parsed.certifications)) {
        parsed.certifications = parsed.certifications.map((c) => {
          const d = fresh.certifications.find((x) => x.id === c.id);
          const generic = !c.url || c.url.includes('linkedin.com/in/prashanthb05/details');
          return d && ['cert-2', 'cert-3', 'cert-4'].includes(c.id) && generic ? { ...c, url: d.url } : c;
        });
      }
      if (Array.isArray(parsed.awards) && parsed.awards[0] && (!parsed.awards[0].link || parsed.awards[0].link.includes('github.com'))) {
        parsed.awards = parsed.awards.map((a, i) => (i === 0 ? { ...a, link: fresh.awards[0]?.link } : a));
      }
      localStorage.setItem(LINK_SEED_KEY, '1');
    }
    // One-time: richer descriptions for the NCMS, NDC and NPUC / Nagarjuna Connect projects (only if still the short originals).
    if (!localStorage.getItem(PROJ_SEED_KEY) && Array.isArray(parsed.projects)) {
      parsed.projects = parsed.projects.map((pr) => {
        const d = DEFAULT_PORTFOLIO_DATA.projects.find((x) => x.id === pr.id);
        return d && ['proj-ncms', 'proj-ndc', 'proj-npuc'].includes(pr.id) && pr.highlights.length <= 2 ? { ...pr, highlights: d.highlights } : pr;
      });
      localStorage.setItem(PROJ_SEED_KEY, '1');
    }
    // One-time: adopt the SEO-focused location and bio copy unless the owner already edited them.
    if (!localStorage.getItem(SEO_SEED_KEY) && parsed.profile) {
      const pr = parsed.profile;
      if (pr.location === 'Bangalore, Karnataka - 560064, India') pr.location = DEFAULT_PORTFOLIO_DATA.profile.location;
      if (typeof pr.bio === 'string' && pr.bio.endsWith('mentor 50+ developers in production engineering.')) pr.bio = DEFAULT_PORTFOLIO_DATA.profile.bio;
      localStorage.setItem(SEO_SEED_KEY, '1');
    }
    // One-time: move the previous default accents (indigo / crimson / vermilion) to the new lime.
    if (!localStorage.getItem(ACCENT_SEED_KEY) && parsed.theme) {
      const a = (parsed.theme.accentHex ?? '').toLowerCase();
      if (['#6366f1', '#e11d48', '#f26a3d'].includes(a)) parsed.theme = { ...parsed.theme, accentHex: '#c8ff2e', accentBrightHex: '#c8ff2e' };
      localStorage.setItem(ACCENT_SEED_KEY, '1');
    }
    // One-time: make Prashanthncet the primary GitHub, keep the old account as secondary.
    if (!localStorage.getItem(GH_SEED_KEY) && parsed.profile) {
      const pr = parsed.profile;
      if (pr.githubHandle?.toLowerCase() === 'prashanth0501' && !pr.githubUrl2) {
        parsed.profile = { ...pr, githubHandle: 'Prashanthncet', githubUrl: 'https://github.com/Prashanthncet', githubHandle2: pr.githubHandle, githubUrl2: pr.githubUrl };
      }
      localStorage.setItem(GH_SEED_KEY, '1');
    }
    return {
      ...DEFAULT_PORTFOLIO_DATA,
      ...parsed,
      profile: { ...DEFAULT_PORTFOLIO_DATA.profile, ...(parsed.profile ?? {}) },
      theme: { ...DEFAULT_PORTFOLIO_DATA.theme, ...(parsed.theme ?? {}) },
      sections: withSections(parsed.sections),
    };
  } catch {
    return DEFAULT_PORTFOLIO_DATA;
  }
}

export const PortfolioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [hadLocal] = useState(() => {
    try { return !!localStorage.getItem(STORAGE_KEY); } catch { return false; }
  });
  const [data, setData] = useState<PortfolioData>(loadStoredData);
  const [isAdminOpen, setIsAdminOpenState] = useState<boolean>(() => {
    return isAdminPath();
  });
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => hasSession());
  const [lastSavedToast, setLastSavedToast] = useState<string | null>(null);

  const setIsAdminOpen = useCallback((open: boolean) => {
    setIsAdminOpenState(open);
    if (typeof window !== 'undefined') {
      const target = open ? '/admin' : '/';
      if (window.location.pathname.replace(/\/+$/, '') !== target.replace(/\/+$/, '')) {
        window.history.pushState({}, '', target);
      }
    }
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setIsAdminOpenState(isAdminPath());
    };
    window.addEventListener('popstate', onPopState);
    window.addEventListener('hashchange', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('hashchange', onPopState);
    };
  }, []);

  const showToast = useCallback((msg: string) => {
    setLastSavedToast(msg);
    window.setTimeout(() => {
      setLastSavedToast((curr) => (curr === msg ? null : curr));
    }, 2400);
  }, []);

  // Published content: if /portfolio.json exists (exported from the admin and uploaded to /public), every visitor
  // sees it. A browser that already has newer local edits (the owner's) keeps them.
  useEffect(() => {
    const ctl = new AbortController();
    fetch('/portfolio.json', { signal: ctl.signal, cache: 'no-cache' })
      .then((r) => (r.ok && (r.headers.get('content-type') ?? '').includes('json') ? r.json() : null))
      .then((remote: PortfolioData | null) => {
        if (!remote || !remote.profile || !remote.experience) return;
        setData((cur) => {
          if (hadLocal && String(remote.lastUpdated) <= String(cur.lastUpdated)) return cur;
          return {
            ...DEFAULT_PORTFOLIO_DATA,
            ...remote,
            profile: { ...DEFAULT_PORTFOLIO_DATA.profile, ...remote.profile },
            theme: { ...DEFAULT_PORTFOLIO_DATA.theme, ...(remote.theme ?? {}) },
            sections: withSections(remote.sections),
          };
        });
      })
      .catch(() => undefined);
    return () => ctl.abort();
  }, [hadLocal]);

  // Apply dynamic accent CSS variables and dark/light peach mode
  useEffect(() => {
    const root = document.documentElement;
    const isLight = data.theme.colorMode === 'light';
    root.classList.toggle('theme-light', isLight);
    root.classList.toggle('dark', !isLight);
    // Light mode uses the fixed peach palette from CSS; dark mode honours the chosen accent.
    const vars = ['--accent', '--accent-bright', '--accent-glow', '--accent-ink'];
    if (isLight) {
      vars.forEach((v) => root.style.removeProperty(v));
    } else {
      const hex = data.theme.accentHex;
      const n = parseInt(hex.slice(1), 16);
      const lum = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
      root.style.setProperty('--accent', hex);
      root.style.setProperty('--accent-bright', hex);
      root.style.setProperty('--accent-glow', `${hex}4d`);
      root.style.setProperty('--accent-ink', lum > 0.55 ? '#0a0d00' : '#ffffff');
    }
  }, [data.theme.colorMode, data.theme.accentHex]);

  // Persist to localStorage whenever data changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // ignore storage quota errors gracefully
    }
  }, [data]);

  // Sync live across browser tabs
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          setData(JSON.parse(e.newValue) as PortfolioData);
        } catch {
          // ignore malformed sync payloads
        }
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const updateData = useCallback(
    (updater: (prev: PortfolioData) => PortfolioData) => {
      setData((prev) => ({
        ...updater(prev),
        lastUpdated: new Date().toISOString(),
      }));
      showToast('Changes synced live');
    },
    [showToast]
  );

  const replaceAllData = useCallback(
    (incoming: PortfolioData) => {
      const { adminPasscode: _legacy, ...next } = incoming as PortfolioData & { adminPasscode?: string };
      void _legacy;
      setData({
        ...DEFAULT_PORTFOLIO_DATA,
        ...next,
        profile: { ...DEFAULT_PORTFOLIO_DATA.profile, ...(next.profile ?? {}) },
        theme: { ...DEFAULT_PORTFOLIO_DATA.theme, ...(next.theme ?? {}) },
        sections: withSections(next.sections),
        lastUpdated: new Date().toISOString(),
      });
      showToast('Portfolio JSON imported');
    },
    [showToast]
  );

  const resetToDefaults = useCallback(() => {
    const fresh = { ...DEFAULT_PORTFOLIO_DATA, lastUpdated: new Date().toISOString() };
    setData(fresh);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    showToast('Reset to Resume defaults');
  }, [showToast]);

  const logoutAdmin = useCallback(() => {
    endSession();
    setIsAuthenticated(false);
    setIsAdminOpen(false);
  }, [setIsAdminOpen]);

  const loginAdmin = useCallback(async (password: string) => {
    const result = await verifyLogin(password);
    if (result.ok) {
      startSession();
      setIsAuthenticated(true);
    }
    return result;
  }, []);

  // Idle timeout: refresh the session on activity, sign out when it expires.
  useEffect(() => {
    if (!isAuthenticated) return;
    let last = 0;
    const bump = () => {
      const now = Date.now();
      if (now - last > 10_000) {
        last = now;
        touchSession();
      }
    };
    const events = ['pointerdown', 'keydown', 'scroll'] as const;
    events.forEach((e) => window.addEventListener(e, bump, { passive: true }));
    const timer = window.setInterval(() => {
      if (!hasSession()) logoutAdmin();
    }, 15_000);
    return () => {
      events.forEach((e) => window.removeEventListener(e, bump));
      window.clearInterval(timer);
    };
  }, [isAuthenticated, logoutAdmin]);

  return (
    <PortfolioContext.Provider
      value={{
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
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
};

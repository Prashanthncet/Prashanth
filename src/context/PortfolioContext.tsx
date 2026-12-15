import React, { useEffect, useState, useCallback } from 'react';
import { PortfolioContext } from './portfolio-context';
import { endSession, hasSession, startSession, touchSession, verifyLogin } from '../lib/auth';
import type { PortfolioData } from '../types/portfolio';
import { DEFAULT_PORTFOLIO_DATA } from '../data/defaultPortfolio';

const STORAGE_KEY = 'prashanth_3d_portfolio_v4';
const SEO_SEED_KEY = 'prashanth_seo_seed_v1';
const GH_SEED_KEY = 'prashanth_github_seed_v1';
const CERT_SEED_KEY = 'prashanth_cert_seed_v2';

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
    // One-time: adopt the SEO-focused location and bio copy unless the owner already edited them.
    if (!localStorage.getItem(SEO_SEED_KEY) && parsed.profile) {
      const pr = parsed.profile;
      if (pr.location === 'Bangalore, Karnataka - 560064, India') pr.location = DEFAULT_PORTFOLIO_DATA.profile.location;
      if (typeof pr.bio === 'string' && pr.bio.endsWith('mentor 50+ developers in production engineering.')) pr.bio = DEFAULT_PORTFOLIO_DATA.profile.bio;
      localStorage.setItem(SEO_SEED_KEY, '1');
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
    };
  } catch {
    return DEFAULT_PORTFOLIO_DATA;
  }
}

export const PortfolioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<PortfolioData>(loadStoredData);
  const [isAdminOpen, setIsAdminOpenState] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.location.pathname === '/admin' || window.location.hash === '#/admin';
  });
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => hasSession());
  const [lastSavedToast, setLastSavedToast] = useState<string | null>(null);

  const setIsAdminOpen = useCallback((open: boolean) => {
    setIsAdminOpenState(open);
    if (typeof window !== 'undefined') {
      const target = open ? '/admin' : '/';
      if (window.location.pathname !== target) {
        window.history.pushState({}, '', target);
      }
    }
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setIsAdminOpenState(
        window.location.pathname === '/admin' || window.location.hash === '#/admin'
      );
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

  // Apply dynamic accent CSS variables and dark/light peach mode
  useEffect(() => {
    const root = document.documentElement;
    const isLight = data.theme.colorMode === 'light';
    root.classList.toggle('theme-light', isLight);
    root.classList.toggle('dark', !isLight);
    if (isLight) {
      root.style.setProperty('--accent', '#e2582d');
      root.style.setProperty('--accent-bright', '#b9381a');
      root.style.setProperty('--accent-glow', 'rgba(226, 88, 45, 0.25)');
    } else {
      root.style.setProperty('--accent', data.theme.accentHex);
      root.style.setProperty('--accent-bright', data.theme.accentBrightHex);
      root.style.setProperty('--accent-glow', `${data.theme.accentHex}47`);
    }
  }, [data.theme.colorMode, data.theme.accentHex, data.theme.accentBrightHex]);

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

  const loginAdmin = useCallback(async (email: string, password: string) => {
    const result = await verifyLogin(email, password);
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

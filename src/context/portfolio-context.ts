import { createContext } from 'react';
import type { PortfolioData } from '../types/portfolio';
import type { LoginResult } from '../lib/auth';

export interface PortfolioContextValue {
  data: PortfolioData;
  updateData: (updater: (prev: PortfolioData) => PortfolioData) => void;
  replaceAllData: (next: PortfolioData) => void;
  resetToDefaults: () => void;
  isAdminOpen: boolean;
  setIsAdminOpen: (open: boolean) => void;
  isAuthenticated: boolean;
  loginAdmin: (email: string, password: string) => Promise<LoginResult>;
  logoutAdmin: () => void;
  lastSavedToast: string | null;
}

export const PortfolioContext = createContext<PortfolioContextValue | null>(null);

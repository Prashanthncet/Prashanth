import { useContext } from 'react';
import { PortfolioContext, type PortfolioContextValue } from './portfolio-context';

export function usePortfolio(): PortfolioContextValue {
  const ctx = useContext(PortfolioContext);
  if (!ctx) throw new Error('usePortfolio must be used inside PortfolioProvider');
  return ctx;
}

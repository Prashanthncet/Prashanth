import React, { Suspense, lazy, useEffect, useState } from 'react';
import { PortfolioProvider } from './context/PortfolioContext';
import { usePortfolio } from './context/usePortfolio';
import { Seo } from './components/seo/Seo';
import { useSectionRoutes } from './lib/useSectionRoutes';
import { AdminPanel } from './components/admin/AdminPanel';
import { NavBar } from './ui/NavBar';
import { Loader } from './ui/Loader';
import { HeroSection } from './sections/HeroSection';
import { BentoSkillsSection } from './sections/BentoSkillsSection';
import { ExperienceSection } from './sections/ExperienceSection';
import { ProjectsSection } from './sections/ProjectsSection';
import { CredentialsSection } from './sections/CredentialsSection';
import { ContactSection } from './sections/ContactSection';
import { detectInitialTier, isWebGLAvailable } from './world/quality';
import { useWorld } from './world/store';

const Experience = lazy(() =>
  import('./scene/Experience').then((m) => ({ default: m.Experience })),
);

const ZombieSurvivalModal = lazy(() =>
  import('./components/game/ZombieSurvivalGame').then((m) => ({
    default: m.ZombieSurvivalModal,
  })),
);

const PortfolioStory: React.FC = () => {
  const { data } = usePortfolio();
  const isLight = data.theme.colorMode === 'light';
  const [isGameOpen, setIsGameOpen] = useState(false);
  useSectionRoutes();
  const webglSupported = useWorld((s) => s.webglSupported);
  const setWebglSupported = useWorld((s) => s.setWebglSupported);
  const setTier = useWorld((s) => s.setTier);
  const setScrollProgress = useWorld((s) => s.setScrollProgress);

  useEffect(() => {
    setTier(detectInitialTier());
    setWebglSupported(isWebGLAvailable());
  }, [setTier, setWebglSupported]);

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      setScrollProgress(p);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [setScrollProgress]);
  return (
    <div className="relative min-h-dvh bg-[var(--bg)] text-[var(--ink)] transition-colors duration-300">
      <Seo />
      {webglSupported && <Loader />}

      {webglSupported && (
        <Suspense fallback={null}>
          <Experience isLight={isLight} />
        </Suspense>
      )}

      {/* Directional readability scrim: keeps left text column 100% crisp while 3D corridor frames the right & edges */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[1] bg-[linear-gradient(90deg,var(--bg)_0%,var(--bg)_38%,transparent_72%)] opacity-85"
      />

      <div className="relative z-10">
        <NavBar onOpenGame={() => setIsGameOpen(true)} />
        <main>
          <HeroSection />
          <BentoSkillsSection />
          <ExperienceSection />
          <ProjectsSection />
          <CredentialsSection />
        </main>
        <ContactSection onOpenGame={() => setIsGameOpen(true)} />
      </div>

      <AdminPanel />
      {isGameOpen && (
        <Suspense fallback={null}>
          <ZombieSurvivalModal
            open={isGameOpen}
            onClose={() => setIsGameOpen(false)}
          />
        </Suspense>
      )}
    </div>
  );
};

export function App() {
  return (
    <PortfolioProvider>
      <PortfolioStory />
    </PortfolioProvider>
  );
}

export default App;

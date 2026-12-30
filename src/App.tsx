import React, { Suspense, lazy, useState } from 'react';
import { PortfolioProvider } from './context/PortfolioContext';
import { Seo } from './components/seo/Seo';
import { useSectionRoutes } from './lib/useSectionRoutes';
import { usePortfolio } from './context/usePortfolio';
import { NavBar } from './components/layout/NavBar';
import { Cursor, Preloader, ScrollProgress } from './components/motion';
import { Hero } from './components/sections/Hero';
import { About } from './components/sections/About';
import { Skills } from './components/sections/Skills';
import { Experience } from './components/sections/Experience';
import { Projects } from './components/sections/Projects';
import { Education } from './components/sections/Education';
import { Awards } from './components/sections/Awards';
import { Contact } from './components/sections/Contact';
import { CustomSection } from './components/sections/CustomSection';
import type { SectionConfig } from './types/portfolio';

const renderSection = (s: SectionConfig) => {
  switch (s.kind) {
    case 'about': return <About key={s.id} />;
    case 'skills': return <Skills key={s.id} />;
    case 'experience': return <Experience key={s.id} />;
    case 'projects': return <Projects key={s.id} />;
    case 'education': return <Education key={s.id} />;
    case 'awards': return <Awards key={s.id} />;
    default: return <CustomSection key={s.id} cfg={s} />;
  }
};

const AdminPanel = lazy(() => import('./components/admin/AdminPanel').then((m) => ({ default: m.AdminPanel })));
const ZombieSurvivalModal = lazy(() =>
  import('./components/game/ZombieSurvivalGame').then((m) => ({ default: m.ZombieSurvivalModal })),
);

const Portfolio: React.FC = () => {
  const { data, isAdminOpen } = usePortfolio();
  const [isGameOpen, setIsGameOpen] = useState(false);
  useSectionRoutes();
  return (
    <div className="relative min-h-dvh bg-bg text-ink">
      <Seo />
      <Preloader name={data.profile.name} monogram={data.profile.monogram} title={data.profile.title} />
      <ScrollProgress />
      <Cursor />
      <NavBar onOpenGame={() => setIsGameOpen(true)} />
      <main>
        <Hero />
        {data.sections.filter((s) => s.visible).map(renderSection)}
        <Contact onOpenGame={() => setIsGameOpen(true)} />
      </main>
      {isAdminOpen && (
        <Suspense fallback={null}>
          <AdminPanel />
        </Suspense>
      )}
      {isGameOpen && (
        <Suspense fallback={null}>
          <ZombieSurvivalModal open={isGameOpen} onClose={() => setIsGameOpen(false)} />
        </Suspense>
      )}
    </div>
  );
};

export function App() {
  return (
    <PortfolioProvider>
      <Portfolio />
    </PortfolioProvider>
  );
}

export default App;

import React, { Suspense, lazy, useState } from 'react';
import { PortfolioProvider } from './context/PortfolioContext';
import { GeoBackground } from './components/layout/GeoBackground';
import { Navbar } from './components/layout/Navbar';
import { HeroSection } from './components/sections/Hero';
import { About } from './components/sections/About';
import { Skills } from './components/sections/Skills';
import { Experience } from './components/sections/Experience';
import { Projects } from './components/sections/Projects';
import { Education } from './components/sections/Education';
import { Awards } from './components/sections/Awards';
import { Contact } from './components/sections/Contact';
import { Seo } from './components/seo/Seo';
import { useSectionRoutes } from './lib/useSectionRoutes';
import { Footer } from './components/layout/Footer';
import { AdminPanel } from './components/admin/AdminPanel';
const ZombieSurvivalModal = lazy(() =>
  import('./components/game/ZombieSurvivalGame').then((m) => ({ default: m.ZombieSurvivalModal })),
);

const PortfolioApp: React.FC = () => {
  const [isGameOpen, setIsGameOpen] = useState(false);
  useSectionRoutes();
  return (
    <div className="relative min-h-dvh">
      <Seo />
      <GeoBackground />
      <Navbar onOpenGame={() => setIsGameOpen(true)} />
      <main>
        <HeroSection />
        <About />
        <Skills />
        <Experience />
        <Projects />
        <Education />
        <Awards />
        <Contact />
      </main>
      <Footer />
      <AdminPanel />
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
      <PortfolioApp />
    </PortfolioProvider>
  );
}

export default App;

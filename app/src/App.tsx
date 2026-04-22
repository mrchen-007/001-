import { useState, useEffect } from 'react';
import Navbar from './sections/Navbar';
import Hero from './sections/Hero';
import CoreCapabilities from './sections/CoreCapabilities';
import Workflow from './sections/Workflow';
import DataHighlights from './sections/DataHighlights';
import AIEngine from './sections/AIEngine';
import CTA from './sections/CTA';
import ParticleBackground from './components/ParticleBackground';
import Dashboard from './dashboard/Dashboard';

function App() {
  const [currentView, setCurrentView] = useState<'landing' | 'dashboard'>('landing');

  useEffect(() => {
    // Smooth scroll for anchor links
    const handleAnchorClick = (e: MouseEvent) => {
      const target = e.target as HTMLAnchorElement;
      if (target.hash && currentView === 'landing') {
        e.preventDefault();
        const element = document.querySelector(target.hash);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }
    };

    document.addEventListener('click', handleAnchorClick);
    return () => document.removeEventListener('click', handleAnchorClick);
  }, [currentView]);

  const enterSystem = () => {
    setCurrentView('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const backToLanding = () => {
    setCurrentView('landing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (currentView === 'dashboard') {
    return <Dashboard onBack={backToLanding} />;
  }

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      {/* Particle Background */}
      <ParticleBackground />
      
      {/* Content */}
      <div className="relative z-10">
        <Navbar onEnterSystem={enterSystem} />
        <main>
          <Hero onEnterSystem={enterSystem} />
          <CoreCapabilities />
          <Workflow />
          <DataHighlights />
          <AIEngine />
          <CTA onEnterSystem={enterSystem} />
        </main>
      </div>
    </div>
  );
}

export default App;

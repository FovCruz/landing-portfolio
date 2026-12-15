import React, { useEffect, useRef } from 'react';
import { MotionConfig } from 'framer-motion';
import { Analytics } from '@vercel/analytics/react';
import Navbar from './components/Navbar';
import HomeSection from './components/HomeSection';
import AboutMeSection from './components/AboutMeSection';
import ExperienceSection from './components/ExperienceSection';
import ProjectsSection from './components/ProjectsSection';
import KnowledgeToolsSection from './components/KnowledgeToolsSection';
import ContactSection from './components/ContactSection';
import Footer from './components/Footer';
import BackgroundWrapper from './components/BackgroundWrapper';
import SocialIcons from './components/SocialIcons';
import CVViewerModal from './components/cv/CVViewerModal';
import ZAxisStage from './components/ZAxisStage';
import { AppProvider, usePreferences } from './context/AppContext';
import useAuthorInteractions from './hooks/useAuthorInteractions';
import { analyticsBeforeSend, scheduleVisit } from './utils/analytics';
import './i18n';

/**
 * Scroll nativo + motor Z-Axis (ZAxisStage). Las capas `position: fixed` (Navbar, SocialIcons,
 * CVViewerModal y los modales en portal) quedan fuera del stage transformado en 3D.
 */
/** Micro-interacciones globales (bordes que se iluminan por proximidad; sin movimiento ni luz en el cursor). */
const AuthorInteractions = () => {
  useAuthorInteractions();
  return null;
};

/** Telemetría propia (/api/visit): una vez por carga, en segundo plano, con el idioma y tema activos. */
const VisitTracker = () => {
  const { lang, theme } = usePreferences();
  const prefs = useRef({ lang, theme });
  prefs.current = { lang, theme };
  useEffect(() => scheduleVisit(() => prefs.current), []);
  return null;
};

const App = () => (
  <AppProvider>
    <AuthorInteractions />
    <VisitTracker />
    <Analytics beforeSend={analyticsBeforeSend} />
    <MotionConfig reducedMotion="user">
      <BackgroundWrapper>
        <Navbar />
        <SocialIcons />
        <ZAxisStage id="main" className="lg:px-16 xl:px-20">
          <HomeSection />
          <ProjectsSection />
          <ExperienceSection />
          <KnowledgeToolsSection />
          <AboutMeSection />
          <ContactSection />
        </ZAxisStage>
        <Footer />
        <CVViewerModal />
      </BackgroundWrapper>
    </MotionConfig>
  </AppProvider>
);

export default App;

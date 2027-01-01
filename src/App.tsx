import React from 'react';
import { Analytics } from '@vercel/analytics/react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AmbientParticles } from './components/AmbientParticles';
import { Header } from './components/Header';
import { KeywordOverlay } from './components/KeywordOverlay';
import { ScreeningModal } from './components/ScreeningModal';
import { ContentProvider } from './context/ContentContext';
import { DropPage } from './pages/DropPage';
import { HomePage } from './pages/HomePage';
import { ManagePage } from './pages/ManagePage';

export const App: React.FC = () => {
  return (
    <ContentProvider>
      <BrowserRouter>
        <AmbientParticles />
        <Header />
        <main>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/d/:slug" element={<DropPage />} />
            <Route path="/manage" element={<ManagePage />} />
            <Route path="*" element={<HomePage />} />
          </Routes>
        </main>
        <ScreeningModal />
        <KeywordOverlay />
        <Analytics />
      </BrowserRouter>
    </ContentProvider>
  );
};

export default App;

import React, { lazy, Suspense } from 'react';
import RoofApp from './RoofApp.jsx';
import LegalPage from './LegalPage.jsx';

const LegacyApp = lazy(() => import('./App.jsx'));

export default function EntryApp() {
  if (window.location.pathname.startsWith('/legal')) return <LegalPage />;
  if (new URLSearchParams(window.location.search).get('classic') === '1') {
    return <Suspense fallback={<p role="status">Abriendo editor anterior…</p>}><LegacyApp /></Suspense>;
  }
  return <RoofApp />;
}

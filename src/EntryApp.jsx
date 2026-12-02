import React, { lazy, Suspense } from 'react';
import LegalPage from './LegalPage.jsx';

const LegacyApp = lazy(() => import('./App.jsx'));

export default function EntryApp() {
  if (window.location.pathname.startsWith('/legal')) return <LegalPage />;
  return <Suspense fallback={<p role="status">Abriendo Cotia…</p>}><LegacyApp /></Suspense>;
}

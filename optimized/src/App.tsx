import { lazy, Suspense } from 'react';
import { NavLink, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { SessionTimer } from './components/SessionTimer';
import { CallsPage } from './pages/CallsPage';

const AnalyticsPage = lazy(() => import('./pages/AnalyticsPage'));

export function App() {
  return (
    <>
      <header className="header">
        <strong>Call Analytics</strong>
        <nav>
          <NavLink to="/" end>Calls</NavLink>
          <NavLink to="/analytics">Analytics</NavLink>
        </nav>
        <SessionTimer />
      </header>
      <main>
        <ErrorBoundary>
          <Suspense fallback={<p>Loading page...</p>}>
            <Routes>
              <Route path="/" element={<CallsPage />} />
              <Route path="/analytics" element={<AnalyticsPage />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </main>
    </>
  );
}

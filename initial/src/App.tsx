import { useEffect, useState } from 'react';
import { NavLink, Route, Routes } from 'react-router-dom';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { CallsPage } from './pages/CallsPage';
import { formatDuration } from './lib/format';

export function App() {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <>
      <header className="header">
        <strong>Call Analytics</strong>
        <nav>
          <NavLink to="/" end>Calls</NavLink>
          <NavLink to="/analytics">Analytics</NavLink>
        </nav>
        <span className="timer">Session {formatDuration(seconds)}</span>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<CallsPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
        </Routes>
      </main>
    </>
  );
}

import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';

import { supabase } from './lib/supabase';
import Shell from './components/Shell';

import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import TeamSetup from './pages/TeamSetup';
import Activities from './pages/Activities';
import Evidence from './pages/Evidence';
import Reports from './pages/Reports';
import Settings from './pages/Settings';

type Page =
  | 'dashboard'
  | 'teams'
  | 'activities'
  | 'evidence'
  | 'reports'
  | 'settings';

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [activePage, setActivePage] = useState<Page>('dashboard');
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setChecking(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (checking) {
    return <main className="page">Loading IMPACTLY...</main>;
  }

  if (!session) {
    return <Auth />;
  }

  const pages: Record<Page, ReactNode> = {
    dashboard: <Dashboard />,
    teams: <TeamSetup />,
    activities: <Activities />,
    evidence: <Evidence />,
    reports: <Reports />,
    settings: <Settings />,
  };

  return (
    <Shell
      activePage={activePage}
      onNavigate={(page) => setActivePage(page as Page)}
    >
      {pages[activePage]}
    </Shell>
  );
}
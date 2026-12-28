import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import {
  LayoutDashboard,
  Activity,
  FileCheck,
  FileText,
  Settings,
  LogOut,
  Globe,
  Users,
} from 'lucide-react';

import { supabase } from '../lib/supabase';

type ShellProps = {
  children: ReactNode;
  activePage: string;
  onNavigate: (page: string) => void;
};

export default function Shell({
  children,
  activePage,
  onNavigate,
}: ShellProps) {
  const { t, i18n } = useTranslation();

  const navigation = [
    { id: 'dashboard', label: t('dashboard'), icon: LayoutDashboard },
    { id: 'teams', label: 'Teams', icon: Users },
    { id: 'activities', label: t('activities'), icon: Activity },
    { id: 'evidence', label: t('evidence'), icon: FileCheck },
    { id: 'reports', label: t('reports'), icon: FileText },
    { id: 'settings', label: t('settings'), icon: Settings },
  ];

  async function handleSignOut() {
    await supabase.auth.signOut();
  }

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">I</div>
          <span>IMPACTLY</span>
        </div>

        <nav className="navigation">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                type="button"
                className={
                  activePage === item.id
                    ? 'nav-item active'
                    : 'nav-item'
                }
                onClick={() => onNavigate(item.id)}
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <label className="language-label">
            <Globe size={17} />

            <select
              value={i18n.language}
              onChange={(e) => void i18n.changeLanguage(e.target.value)}
            >
              <option value="en">English</option>
              <option value="kk">Қазақша</option>
              <option value="ru">Русский</option>
            </select>
          </label>

          <button
            type="button"
            className="nav-item sign-out"
            onClick={handleSignOut}
          >
            <LogOut size={19} />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <span>Every action. Every proof. Every impact.</span>
        </header>

        <div className="page-content">
          {children}
        </div>
      </div>
    </div>
  );
}
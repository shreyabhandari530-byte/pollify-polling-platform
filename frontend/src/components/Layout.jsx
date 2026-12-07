import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import UserProfileModal from './UserProfileModal';
import { checkHealth } from '../services/api';

const ROUTE_META = {
  '/dashboard': {
    title: 'Analytics Dashboard',
    subtitle: 'Real-time overview of polls, participation, and recent votes',
  },
  '/explore': {
    title: 'Explore Polls',
    subtitle: 'Discover active polls, cast your vote, and watch live outcomes',
  },
  '/create': {
    title: 'Create New Poll',
    subtitle: 'Design a question, customize options, and publish instantly',
  },
  '/my-polls': {
    title: 'My Polls',
    subtitle: 'Manage polls you created, inspect results, or update status',
  },
};

export default function Layout({ children }) {
  const { pathname } = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [apiConnected, setApiConnected] = useState(true);

  const meta = pathname.startsWith('/polls/')
    ? {
        title: 'Poll Details & Voting',
        subtitle: 'Submit your vote and view real-time database results',
      }
    : ROUTE_META[pathname] || {
        title: 'Pollify',
        subtitle: 'Real-Time Polling & Survey Platform',
      };

  useEffect(() => {
    let active = true;
    const verifyHealth = async () => {
      try {
        await checkHealth();
        if (active) setApiConnected(true);
      } catch {
        if (active) setApiConnected(false);
      }
    };
    verifyHealth();
    const timer = setInterval(verifyHealth, 30000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  return (
    <div className="app-shell">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onOpenProfile={() => setProfileOpen(true)}
      />

      <div className="app-main">
        <TopBar
          title={meta.title}
          subtitle={meta.subtitle}
          apiConnected={apiConnected}
          onOpenSidebar={() => setSidebarOpen(true)}
          onOpenProfile={() => setProfileOpen(true)}
        />
        <main className="app-content">{children}</main>
      </div>

      <UserProfileModal isOpen={profileOpen} onClose={() => setProfileOpen(false)} />
    </div>
  );
}

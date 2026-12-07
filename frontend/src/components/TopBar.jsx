import { Link } from 'react-router-dom';
import { Menu, Plus, Wifi, WifiOff } from 'lucide-react';
import { useUser } from '../context/UserContext';

export default function TopBar({
  title,
  subtitle,
  apiConnected,
  onOpenSidebar,
  onOpenProfile,
}) {
  const { displayName, initials } = useUser();

  return (
    <header className="topbar">
      <div className="topbar__left">
        <button
          type="button"
          className="icon-btn topbar__menu-btn"
          onClick={onOpenSidebar}
          aria-label="Open navigation menu"
        >
          <Menu size={22} />
        </button>
        <div>
          <h1 className="topbar__title">{title}</h1>
          {subtitle && <p className="topbar__subtitle">{subtitle}</p>}
        </div>
      </div>

      <div className="topbar__right">
        <div
          className={`api-status ${apiConnected ? 'api-status--online' : 'api-status--offline'}`}
          title={apiConnected ? 'Connected to Express + SQLite API' : 'Backend unreachable'}
        >
          {apiConnected ? <Wifi size={14} /> : <WifiOff size={14} />}
          <span>{apiConnected ? 'API Connected' : 'API Offline'}</span>
        </div>

        <Link to="/create" className="btn btn--primary btn--sm topbar__create-btn">
          <Plus size={16} />
          <span>Create Poll</span>
        </Link>

        <button
          type="button"
          className="topbar__profile-btn"
          onClick={onOpenProfile}
          aria-label="Open user profile"
        >
          <div className="avatar-circle avatar-circle--sm">{initials}</div>
          <span className="topbar__profile-name">{displayName}</span>
        </button>
      </div>
    </header>
  );
}

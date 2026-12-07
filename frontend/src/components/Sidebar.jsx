import { NavLink, Link } from 'react-router-dom';
import {
  BarChart3,
  Compass,
  FolderKanban,
  Home,
  LayoutDashboard,
  PlusCircle,
  X,
  Vote,
} from 'lucide-react';
import { useUser } from '../context/UserContext';

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/explore', label: 'Explore Polls', icon: Compass },
  { to: '/create', label: 'Create Poll', icon: PlusCircle },
  { to: '/my-polls', label: 'My Polls', icon: FolderKanban },
];

export default function Sidebar({ isOpen, onClose, onOpenProfile }) {
  const { displayName, role, initials } = useUser();

  return (
    <>
      {isOpen && <div className="sidebar-backdrop" onClick={onClose} aria-hidden="true" />}

      <aside className={`sidebar ${isOpen ? 'sidebar--open' : ''}`}>
        <div className="sidebar__header">
          <Link to="/" className="brand-logo" onClick={onClose}>
            <div className="brand-logo__icon">
              <Vote size={20} />
            </div>
            <div>
              <span className="brand-logo__name">Pollify</span>
              <span className="brand-logo__tag">Live Surveys</span>
            </div>
          </Link>

          <button
            type="button"
            className="icon-btn sidebar__close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="sidebar__nav" aria-label="Main navigation">
          <p className="sidebar__section-label">Workspace</p>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onClose}
                className={({ isActive }) =>
                  `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`
                }
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar__promo">
          <div className="sidebar__promo-icon">
            <BarChart3 size={18} />
          </div>
          <h4>Instant Insights</h4>
          <p>Launch polls in seconds with live SQLite-backed percentage tracking.</p>
          <Link to="/create" className="btn btn--primary btn--sm btn--full" onClick={onClose}>
            New Poll
          </Link>
        </div>

        <button
          type="button"
          className="sidebar__profile"
          onClick={() => {
            onClose();
            onOpenProfile();
          }}
        >
          <div className="avatar-circle">{initials}</div>
          <div className="sidebar__profile-info">
            <span className="sidebar__profile-name">{displayName}</span>
            <span className="sidebar__profile-role">{role}</span>
          </div>
        </button>
      </aside>
    </>
  );
}

import { Link } from 'react-router-dom';
import { Compass, Home, LayoutDashboard } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="not-found-page">
      <div className="not-found-card">
        <span className="not-found-card__code">404</span>
        <h1 className="not-found-card__title">Page Not Found</h1>
        <p className="not-found-card__description">
          The page or poll you are looking for doesn&apos;t exist or may have been removed.
        </p>
        <div className="not-found-card__actions">
          <Link to="/" className="btn btn--ghost">
            <Home size={16} />
            Home
          </Link>
          <Link to="/dashboard" className="btn btn--secondary">
            <LayoutDashboard size={16} />
            Dashboard
          </Link>
          <Link to="/explore" className="btn btn--primary">
            <Compass size={16} />
            Explore Polls
          </Link>
        </div>
      </div>
    </div>
  );
}

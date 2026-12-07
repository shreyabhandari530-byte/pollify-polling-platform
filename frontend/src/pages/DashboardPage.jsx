import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Clock,
  Layers,
  PlusCircle,
  RefreshCw,
  Vote,
} from 'lucide-react';
import {
  fetchDashboardAnalytics,
  fetchDashboardStats,
  fetchRecentActivity,
  getApiErrorMessage,
} from '../services/api';
import { useUser } from '../context/UserContext';
import { usePollingInterval } from '../hooks/usePollingInterval';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorState from '../components/ErrorState';
import EmptyState from '../components/EmptyState';
import DashboardAnalytics from '../components/DashboardAnalytics';
import { formatDate, formatRelativeTime } from '../utils/formatters';

export default function DashboardPage() {
  const { voterId } = useUser();
  const [stats, setStats] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [recent, setRecent] = useState({ recentPolls: [], recentVotes: [] });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const loadDashboard = useCallback(
    async ({ silent = false } = {}) => {
      try {
        if (!silent) setLoading(true);
        else setRefreshing(true);

        const [statsData, recentData, analyticsData] = await Promise.all([
          fetchDashboardStats(),
          fetchRecentActivity(voterId),
          fetchDashboardAnalytics(),
        ]);

        setStats(statsData);
        setRecent(recentData);
        setAnalytics(analyticsData);
        setError(null);
      } catch (err) {
        setError(getApiErrorMessage(err, 'Failed to load dashboard metrics.'));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [voterId]
  );

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  // Periodically sync dashboard metrics every 10 seconds
  usePollingInterval(() => {
    loadDashboard({ silent: true });
  }, 10000);

  if (loading) {
    return <LoadingSpinner label="Loading real-time dashboard..." fullPage />;
  }

  if (error && !stats) {
    return <ErrorState title="Dashboard unavailable" message={error} onRetry={() => loadDashboard()} />;
  }

  const statCards = [
    {
      label: 'Total Polls Created',
      value: stats?.totalPolls ?? 0,
      icon: Layers,
      accent: 'indigo',
      helper: 'Stored in SQLite',
    },
    {
      label: 'Total Votes Received',
      value: stats?.totalVotes ?? 0,
      icon: Vote,
      accent: 'violet',
      helper: 'Verified unique votes',
    },
    {
      label: 'Active Polls',
      value: stats?.activePolls ?? 0,
      icon: Activity,
      accent: 'emerald',
      helper: 'Currently accepting votes',
    },
    {
      label: 'Completed Polls',
      value: stats?.completedPolls ?? 0,
      icon: CheckCircle2,
      accent: 'blue',
      helper: 'Closed or expired',
    },
  ];

  return (
    <div className="page-stack">
      <div className="dashboard-toolbar">
        <div className="live-indicator">
          <span className="live-indicator__pulse" />
          <span>Synced with Backend Database</span>
        </div>

        <div className="dashboard-toolbar__actions">
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={() => loadDashboard({ silent: true })}
            disabled={refreshing}
          >
            <RefreshCw size={15} className={refreshing ? 'spin' : ''} />
            Refresh Data
          </button>
          <Link to="/create" className="btn btn--primary btn--sm">
            <PlusCircle size={15} />
            Create Poll
          </Link>
        </div>
      </div>

      <section className="stats-grid" aria-label="Dashboard overview statistics">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <article key={card.label} className={`stat-card stat-card--${card.accent}`}>
              <div className="stat-card__header">
                <span className="stat-card__label">{card.label}</span>
                <div className="stat-card__icon">
                  <Icon size={20} />
                </div>
              </div>
              <div className="stat-card__value">{card.value}</div>
              <p className="stat-card__helper">{card.helper}</p>
            </article>
          );
        })}
      </section>

      <DashboardAnalytics analytics={analytics} />

      <div className="dashboard-grid">
        <section className="card">
          <div className="card__header">
            <div>
              <h2 className="section-heading">Recently Created Polls</h2>
              <p className="text-muted text-sm">Latest surveys published across the platform</p>
            </div>
            <Link to="/explore" className="link-action">
              View all <ArrowRight size={15} />
            </Link>
          </div>

          {recent.recentPolls.length === 0 ? (
            <EmptyState
              icon={Layers}
              title="No polls created yet"
              description="Create your first poll to start collecting live responses."
              action={
                <Link to="/create" className="btn btn--primary btn--sm">
                  <PlusCircle size={15} /> Create First Poll
                </Link>
              }
            />
          ) : (
            <div className="recent-polls-list">
              {recent.recentPolls.map((poll) => (
                <Link key={poll.id} to={`/polls/${poll.id}`} className="recent-poll-row">
                  <div className="recent-poll-row__main">
                    <div className="recent-poll-row__badges">
                      <span className="badge badge--category">{poll.category}</span>
                      <span
                        className={`badge ${
                          poll.status === 'active' ? 'badge--active' : 'badge--closed'
                        }`}
                      >
                        {poll.status === 'active' ? 'Active' : 'Closed'}
                      </span>
                    </div>
                    <h3 className="recent-poll-row__title">{poll.question}</h3>
                    <span className="text-muted text-xs">
                      Created {formatDate(poll.created_at)} &bull; {poll.options?.length || 0} options
                    </span>
                  </div>

                  <div className="recent-poll-row__votes">
                    <strong>{poll.total_votes}</strong>
                    <span>{poll.total_votes === 1 ? 'vote' : 'votes'}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        <div className="dashboard-side-stack">
          <section className="card">
            <div className="card__header">
              <div>
                <h2 className="section-heading">Recent Voting Activity</h2>
                <p className="text-muted text-sm">Live stream of submitted ballots</p>
              </div>
            </div>

            {recent.recentVotes.length === 0 ? (
              <EmptyState
                icon={Clock}
                title="No voting activity yet"
                description="Votes cast on any poll will appear here in real time."
              />
            ) : (
              <div className="activity-feed">
                {recent.recentVotes.map((activity) => (
                  <Link
                    key={activity.id}
                    to={`/polls/${activity.poll_id}`}
                    className="activity-item"
                  >
                    <div className="activity-item__dot" />
                    <div className="activity-item__content">
                      <p className="activity-item__text">
                        <strong>{activity.voter_tag}</strong> voted for{' '}
                        <span className="activity-item__choice">"{activity.option_text}"</span>
                      </p>
                      <p className="activity-item__poll">{activity.poll_question}</p>
                      <span className="activity-item__time">
                        {formatRelativeTime(activity.created_at)}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

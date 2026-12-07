import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Compass, PlusCircle, Search, SlidersHorizontal, X } from 'lucide-react';
import { fetchPolls, getApiErrorMessage, POLL_CATEGORIES } from '../services/api';
import { useUser } from '../context/UserContext';
import PollCard from '../components/PollCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';

export default function ExplorePollsPage() {
  const { voterId } = useUser();
  const [polls, setPolls] = useState([]);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [status, setStatus] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 250);
    return () => clearTimeout(timer);
  }, [search]);

  const loadPolls = useCallback(async () => {
    try {
      setLoading(true);
      const data = await fetchPolls({
        search: debouncedSearch || undefined,
        category: category !== 'All' ? category : undefined,
        status: status !== 'all' ? status : undefined,
        voter_id: voterId,
      });
      setPolls(data);
      setError(null);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load polls.'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, category, status, voterId]);

  useEffect(() => {
    loadPolls();
  }, [loadPolls]);

  const resetFilters = () => {
    setSearch('');
    setDebouncedSearch('');
    setCategory('All');
    setStatus('all');
  };

  const hasActiveFilters = Boolean(debouncedSearch) || category !== 'All' || status !== 'all';

  return (
    <div className="page-stack">
      <section className="card filter-panel">
        <div className="filter-panel__top">
          <div className="search-input-wrap">
            <Search size={18} className="search-input-wrap__icon" />
            <input
              type="text"
              className="form-input form-input--search"
              placeholder="Search polls by question, description, or keyword..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search polls"
            />
            {search && (
              <button
                type="button"
                className="search-input-wrap__clear"
                onClick={() => setSearch('')}
                aria-label="Clear search"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div className="filter-panel__controls">
            <div className="select-wrap">
              <SlidersHorizontal size={15} />
              <select
                className="form-select"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                aria-label="Filter by status"
              >
                <option value="all">All Statuses</option>
                <option value="active">Active Only</option>
                <option value="closed">Closed Only</option>
              </select>
            </div>

            {hasActiveFilters && (
              <button type="button" className="btn btn--ghost btn--sm" onClick={resetFilters}>
                Reset Filters
              </button>
            )}
          </div>
        </div>

        <div className="category-pills" role="tablist" aria-label="Filter by category">
          {['All', ...POLL_CATEGORIES].map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={category === cat}
              className={`category-pill ${category === cat ? 'category-pill--active' : ''}`}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      <div className="results-summary-bar">
        <p className="text-muted text-sm">
          Showing <strong>{polls.length}</strong> {polls.length === 1 ? 'poll' : 'polls'}
          {category !== 'All' ? ` in ${category}` : ''}
        </p>
        <Link to="/create" className="btn btn--primary btn--sm">
          <PlusCircle size={15} />
          New Poll
        </Link>
      </div>

      {loading ? (
        <LoadingSpinner label="Fetching polls from database..." />
      ) : error ? (
        <ErrorState title="Could not load polls" message={error} onRetry={loadPolls} />
      ) : polls.length === 0 ? (
        <EmptyState
          icon={Compass}
          title={hasActiveFilters ? 'No matching polls found' : 'No polls available yet'}
          description={
            hasActiveFilters
              ? 'Try adjusting your search keywords, category, or status filters.'
              : 'Be the first to launch a poll on Pollify and invite others to vote!'
          }
          action={
            hasActiveFilters ? (
              <button type="button" className="btn btn--secondary" onClick={resetFilters}>
                Clear All Filters
              </button>
            ) : (
              <Link to="/create" className="btn btn--primary">
                <PlusCircle size={16} /> Create Poll
              </Link>
            )
          }
        />
      ) : (
        <div className="polls-grid">
          {polls.map((poll) => (
            <PollCard key={poll.id} poll={poll} />
          ))}
        </div>
      )}
    </div>
  );
}

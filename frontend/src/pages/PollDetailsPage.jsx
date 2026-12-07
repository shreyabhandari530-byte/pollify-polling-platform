import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Lock,
  Share2,
  ShieldCheck,
  User,
  Users,
  Vote,
} from 'lucide-react';
import {
  fetchPollById,
  fetchPollResults,
  getApiErrorMessage,
  submitVote,
} from '../services/api';
import { useUser } from '../context/UserContext';
import { useToast } from '../context/ToastContext';
import { usePollingInterval } from '../hooks/usePollingInterval';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorState from '../components/ErrorState';
import LiveResultsPanel from '../components/LiveResultsPanel';
import PollResultsCharts from '../components/PollResultsCharts';
import ConfirmDialog from '../components/ConfirmDialog';
import { formatDateTime } from '../utils/formatters';

export default function PollDetailsPage() {
  const { id } = useParams();
  const { voterId } = useUser();
  const { toast } = useToast();

  const [poll, setPoll] = useState(null);
  const [selectedOptionId, setSelectedOptionId] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshingResults, setRefreshingResults] = useState(false);
  const [submittingVote, setSubmittingVote] = useState(false);
  const [error, setError] = useState(null);

  const loadPoll = useCallback(async () => {
    try {
      setLoading(true);
      const data = await fetchPollById(id, voterId);
      setPoll(data);
      if (data.user_voted_option_id) {
        setSelectedOptionId(data.user_voted_option_id);
      }
      setError(null);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load poll details.'));
    } finally {
      setLoading(false);
    }
  }, [id, voterId]);

  const refreshLiveResults = useCallback(async () => {
    if (!poll) return;
    try {
      setRefreshingResults(true);
      const results = await fetchPollResults(id, voterId);
      setPoll((prev) =>
        prev
          ? {
              ...prev,
              status: results.status,
              total_votes: results.total_votes,
              options: results.options,
              leading_option_ids: results.leading_option_ids,
              has_voted: results.has_voted,
              user_voted_option_id: results.user_voted_option_id,
            }
          : prev
      );
    } catch {
      // Silent background refresh failure; manual interactions handle visible errors
    } finally {
      setRefreshingResults(false);
    }
  }, [id, poll, voterId]);

  useEffect(() => {
    loadPoll();
  }, [loadPoll]);

  // Periodically fetch live results every 5 seconds so multiple users see updated counts
  usePollingInterval(
    refreshLiveResults,
    5000,
    Boolean(poll) && poll?.status === 'active'
  );

  const handleRequestVoteSubmit = (e) => {
    e.preventDefault();
    if (!selectedOptionId) {
      toast.warning('Please select an answer option before submitting.');
      return;
    }
    setConfirmOpen(true);
  };

  const handleConfirmedVote = async () => {
    if (!selectedOptionId) return;
    setSubmittingVote(true);

    try {
      const response = await submitVote(id, {
        option_id: selectedOptionId,
        voter_id: voterId,
      });
      setPoll(response.data);
      setConfirmOpen(false);
      toast.success(response.message || 'Your vote has been recorded!');
    } catch (err) {
      const message = getApiErrorMessage(err, 'Failed to submit your vote.');
      toast.error(message);
      setConfirmOpen(false);
      // Sync state in case poll was closed or already voted
      loadPoll();
    } finally {
      setSubmittingVote(false);
    }
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success('Poll link copied to clipboard!');
    } catch {
      toast.info('Copy this page URL from your browser address bar to share.');
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading poll details..." fullPage />;
  }

  if (error || !poll) {
    return (
      <div className="page-stack">
        <Link to="/explore" className="back-link">
          <ArrowLeft size={16} /> Back to Explore Polls
        </Link>
        <ErrorState
          title="Poll not available"
          message={error || 'This poll could not be found.'}
          onRetry={loadPoll}
        />
      </div>
    );
  }

  const isActive = poll.status === 'active';
  const canVote = isActive && !poll.has_voted;
  const chosenOption = poll.options.find((opt) => opt.id === selectedOptionId);

  return (
    <div className="page-stack">
      <div className="poll-details-topbar">
        <Link to="/explore" className="back-link">
          <ArrowLeft size={16} /> Back to Explore Polls
        </Link>

        <button type="button" className="btn btn--secondary btn--sm" onClick={handleShare}>
          <Share2 size={15} />
          Share Poll
        </button>
      </div>

      <section className="card poll-hero-card">
        <div className="poll-hero-card__badges">
          <span className="badge badge--category">{poll.category}</span>
          <span className={`badge ${isActive ? 'badge--active' : 'badge--closed'}`}>
            <span className="status-dot" />
            {isActive ? 'Active Poll' : poll.is_expired ? 'Expired' : 'Closed'}
          </span>
          {poll.has_voted && (
            <span className="voted-pill">
              <CheckCircle2 size={13} /> Vote Recorded
            </span>
          )}
        </div>

        <h2 className="poll-hero-card__question">{poll.question}</h2>
        {poll.description && <p className="poll-hero-card__description">{poll.description}</p>}

        <div className="poll-meta-strip">
          <div className="poll-meta-strip__item">
            <User size={15} />
            <span>By {poll.creator_name || 'Pollify User'}</span>
          </div>
          <div className="poll-meta-strip__item">
            <Users size={15} />
            <span>
              <strong>{poll.total_votes}</strong> total {poll.total_votes === 1 ? 'vote' : 'votes'}
            </span>
          </div>
          <div className="poll-meta-strip__item">
            <Calendar size={15} />
            <span>Created {formatDateTime(poll.created_at)}</span>
          </div>
          <div className="poll-meta-strip__item">
            <Clock size={15} />
            <span>
              {poll.expires_at ? `Expires ${formatDateTime(poll.expires_at)}` : 'No expiration'}
            </span>
          </div>
        </div>
      </section>

      <div className="poll-details-grid">
        <section className="card voting-panel">
          <div className="voting-panel__header">
            <h2 className="section-heading">Cast Your Vote</h2>
            <p className="text-muted text-sm">
              {poll.has_voted
                ? 'Your ballot has been permanently recorded for this poll.'
                : isActive
                  ? 'Select one answer choice below and submit your vote.'
                  : 'Voting is closed for this poll.'}
            </p>
          </div>

          {!isActive && (
            <div className="alert-banner alert-banner--warning">
              <Lock size={16} />
              <span>
                This poll is currently closed{poll.is_expired ? ' (expired)' : ''} and no longer
                accepting new votes.
              </span>
            </div>
          )}

          {poll.has_voted && (
            <div className="alert-banner alert-banner--success">
              <ShieldCheck size={16} />
              <span>
                You already voted on this poll. Duplicate votes are blocked by the database.
              </span>
            </div>
          )}

          <form onSubmit={handleRequestVoteSubmit} className="vote-options-form">
            <div className="vote-options-list" role="radiogroup" aria-label="Poll answer options">
              {poll.options.map((option, index) => {
                const isSelected = selectedOptionId === option.id;
                const isUserVote = poll.user_voted_option_id === option.id;

                return (
                  <label
                    key={option.id}
                    className={`vote-option-card ${
                      isSelected ? 'vote-option-card--selected' : ''
                    } ${!canVote ? 'vote-option-card--disabled' : ''}`}
                  >
                    <input
                      type="radio"
                      name="poll-option"
                      value={option.id}
                      checked={isSelected}
                      disabled={!canVote}
                      onChange={() => setSelectedOptionId(option.id)}
                      className="vote-option-card__radio"
                    />
                    <span className="vote-option-card__indicator">
                      {String.fromCharCode(65 + index)}
                    </span>
                    <span className="vote-option-card__text">{option.option_text}</span>
                    {isUserVote && (
                      <span className="voted-pill">
                        <CheckCircle2 size={13} /> Your Pick
                      </span>
                    )}
                  </label>
                );
              })}
            </div>

            {canVote && (
              <div className="voting-panel__footer">
                <button
                  type="submit"
                  className="btn btn--primary btn--full"
                  disabled={!selectedOptionId || submittingVote}
                >
                  <Vote size={18} />
                  {submittingVote ? 'Submitting...' : 'Submit Vote'}
                </button>
              </div>
            )}
          </form>
        </section>

        <LiveResultsPanel
          options={poll.options}
          totalVotes={poll.total_votes}
          userVotedOptionId={poll.user_voted_option_id}
          isRefreshing={refreshingResults}
          onRefresh={refreshLiveResults}
        />
      </div>

      <PollResultsCharts poll={poll} />

      <ConfirmDialog
        isOpen={confirmOpen}
        variant="primary"
        title="Confirm Your Vote"
        message={
          chosenOption
            ? `Are you sure you want to vote for "${chosenOption.option_text}"? You can only vote once on this poll.`
            : 'Confirm submitting your vote?'
        }
        confirmLabel="Confirm & Submit Vote"
        cancelLabel="Review Choice"
        isLoading={submittingVote}
        onConfirm={handleConfirmedVote}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}

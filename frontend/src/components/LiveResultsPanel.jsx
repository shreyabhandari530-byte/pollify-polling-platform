import { Trophy, BarChart3, CheckCircle2, RefreshCw } from 'lucide-react';
import EmptyState from './EmptyState';

const OPTION_PALETTES = [
  { bar: 'linear-gradient(90deg, #6366f1, #8b5cf6)', soft: '#eef2ff', text: '#4f46e5' },
  { bar: 'linear-gradient(90deg, #3b82f6, #06b6d4)', soft: '#eff6ff', text: '#2563eb' },
  { bar: 'linear-gradient(90deg, #10b981, #14b8a6)', soft: '#ecfdf5', text: '#059669' },
  { bar: 'linear-gradient(90deg, #f59e0b, #f97316)', soft: '#fffbeb', text: '#d97706' },
  { bar: 'linear-gradient(90deg, #ec4899, #f43f5e)', soft: '#fdf2f8', text: '#db2777' },
  { bar: 'linear-gradient(90deg, #8b5cf6, #d946ef)', soft: '#f5f3ff', text: '#7c3aed' },
];

export default function LiveResultsPanel({
  options = [],
  totalVotes = 0,
  userVotedOptionId = null,
  isRefreshing = false,
  onRefresh = null,
}) {
  return (
    <section className="card results-panel">
      <div className="results-panel__header">
        <div>
          <div className="results-panel__title-row">
            <h2 className="section-heading">Live Results</h2>
            <span className="live-indicator">
              <span className="live-indicator__pulse" />
              Live Sync
            </span>
          </div>
          <p className="text-muted text-sm">
            {totalVotes} total {totalVotes === 1 ? 'vote' : 'votes'} recorded from database
          </p>
        </div>

        {onRefresh && (
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={onRefresh}
            disabled={isRefreshing}
          >
            <RefreshCw size={14} className={isRefreshing ? 'spin' : ''} />
            Refresh
          </button>
        )}
      </div>

      {totalVotes === 0 ? (
        <EmptyState
          icon={BarChart3}
          title="No votes recorded yet"
          description="Results will update in real time as soon as the first vote is submitted."
        />
      ) : (
        <div className="results-list">
          {options.map((option, index) => {
            const palette = OPTION_PALETTES[index % OPTION_PALETTES.length];
            const isUserChoice = userVotedOptionId === option.id;

            return (
              <div
                key={option.id}
                className={`result-item ${option.is_winner ? 'result-item--winner' : ''}`}
              >
                <div className="result-item__header">
                  <div className="result-item__label-group">
                    <span
                      className="result-item__index"
                      style={{ background: palette.soft, color: palette.text }}
                    >
                      {String.fromCharCode(65 + index)}
                    </span>
                    <span className="result-item__text">{option.option_text}</span>
                    {option.is_winner && (
                      <span className="winner-badge">
                        <Trophy size={12} /> Leading
                      </span>
                    )}
                    {isUserChoice && (
                      <span className="voted-pill">
                        <CheckCircle2 size={12} /> Your Vote
                      </span>
                    )}
                  </div>

                  <div className="result-item__stats">
                    <span className="result-item__count">
                      {option.votes} {option.votes === 1 ? 'vote' : 'votes'}
                    </span>
                    <span className="result-item__percent">{option.percentage}%</span>
                  </div>
                </div>

                <div className="result-bar-track" role="progressbar" aria-valuenow={option.percentage} aria-valuemin={0} aria-valuemax={100}>
                  <div
                    className="result-bar-fill"
                    style={{
                      width: `${Math.max(option.percentage, option.votes > 0 ? 3 : 0)}%`,
                      background: palette.bar,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

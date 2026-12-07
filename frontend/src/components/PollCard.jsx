import { Link } from 'react-router-dom';
import { Calendar, CheckCircle2, ArrowUpRight, Users, Clock } from 'lucide-react';
import { formatDate } from '../utils/formatters';

export default function PollCard({ poll }) {
  const isActive = poll.status === 'active';

  return (
    <article className="poll-card">
      <div className="poll-card__top">
        <span className="badge badge--category">{poll.category}</span>
        <span className={`badge ${isActive ? 'badge--active' : 'badge--closed'}`}>
          <span className="status-dot" />
          {isActive ? 'Active' : 'Closed'}
        </span>
      </div>

      <div className="poll-card__body">
        <h3 className="poll-card__question">{poll.question}</h3>
        <p className="poll-card__description">
          {poll.description || 'Cast your vote and explore live community consensus in real time.'}
        </p>
      </div>

      <div className="poll-card__meta">
        <div className="poll-card__meta-item">
          <Users size={15} />
          <span>
            <strong>{poll.total_votes}</strong> {poll.total_votes === 1 ? 'vote' : 'votes'}
          </span>
        </div>
        <div className="poll-card__meta-item">
          <Calendar size={15} />
          <span>{formatDate(poll.created_at)}</span>
        </div>
        {poll.expires_at && (
          <div className="poll-card__meta-item">
            <Clock size={15} />
            <span>Ends {formatDate(poll.expires_at)}</span>
          </div>
        )}
      </div>

      <div className="poll-card__footer">
        <div className="poll-card__tags">
          <span className="poll-card__option-count">
            {poll.options?.length || 0} options
          </span>
          {poll.has_voted && (
            <span className="voted-pill">
              <CheckCircle2 size={13} /> Voted
            </span>
          )}
        </div>
        <Link to={`/polls/${poll.id}`} className="btn btn--primary btn--sm">
          View Poll
          <ArrowUpRight size={15} />
        </Link>
      </div>
    </article>
  );
}

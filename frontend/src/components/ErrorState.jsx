import { AlertTriangle, RefreshCw } from 'lucide-react';

export default function ErrorState({
  title = 'Unable to load data',
  message = 'An error occurred while communicating with the server.',
  onRetry = null,
}) {
  return (
    <div className="state-card state-card--error">
      <div className="state-card__icon state-card__icon--error">
        <AlertTriangle size={28} />
      </div>
      <h3 className="state-card__title">{title}</h3>
      <p className="state-card__description">{message}</p>
      {onRetry && (
        <div className="state-card__action">
          <button type="button" className="btn btn--secondary" onClick={onRetry}>
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      )}
    </div>
  );
}

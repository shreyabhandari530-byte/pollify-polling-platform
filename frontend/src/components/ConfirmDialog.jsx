import { AlertTriangle, CheckCircle2, X } from 'lucide-react';

export default function ConfirmDialog({
  isOpen,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  isLoading = false,
  onConfirm,
  onCancel,
}) {
  if (!isOpen) return null;

  const Icon = variant === 'danger' ? AlertTriangle : CheckCircle2;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
      <div className="modal-card modal-card--sm">
        <div className="modal-card__header">
          <div className={`modal-badge modal-badge--${variant}`}>
            <Icon size={20} />
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onCancel}
            disabled={isLoading}
            aria-label="Close dialog"
          >
            <X size={18} />
          </button>
        </div>
        <h3 id="confirm-title" className="modal-card__title">
          {title}
        </h3>
        <p className="modal-card__message">{message}</p>
        <div className="modal-card__actions">
          <button
            type="button"
            className="btn btn--ghost"
            onClick={onCancel}
            disabled={isLoading}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            className={`btn ${variant === 'danger' ? 'btn--danger' : 'btn--primary'}`}
            onClick={onConfirm}
            disabled={isLoading}
          >
            {isLoading ? 'Processing...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

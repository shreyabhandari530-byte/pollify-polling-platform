import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  Calendar,
  Edit3,
  FolderKanban,
  Lock,
  Plus,
  PlusCircle,
  Trash2,
  Unlock,
  Users,
  X,
} from 'lucide-react';
import {
  deletePoll,
  fetchPolls,
  getApiErrorMessage,
  POLL_CATEGORIES,
  togglePollStatus,
  updatePoll,
} from '../services/api';
import { useUser } from '../context/UserContext';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import ConfirmDialog from '../components/ConfirmDialog';
import { formatDate, toDateTimeLocalValue } from '../utils/formatters';

export default function MyPollsPage() {
  const { userId } = useUser();
  const { toast } = useToast();

  const [polls, setPolls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [editTarget, setEditTarget] = useState(null);
  const [editQuestion, setEditQuestion] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editCategory, setEditCategory] = useState('General');
  const [editExpiresAt, setEditExpiresAt] = useState('');
  const [editOptions, setEditOptions] = useState([]);
  const [savingEdit, setSavingEdit] = useState(false);

  const loadMyPolls = useCallback(async () => {
    try {
      setLoading(true);
      const data = await fetchPolls({
        created_by: userId,
        voter_id: userId,
      });
      setPolls(data);
      setError(null);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load your polls.'));
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    loadMyPolls();
  }, [loadMyPolls]);

  const handleToggleStatus = async (poll) => {
    const nextStatus = poll.status === 'active' ? 'closed' : 'active';
    try {
      const updated = await togglePollStatus(poll.id, {
        status: nextStatus,
        created_by: userId,
      });
      setPolls((prev) => prev.map((item) => (item.id === poll.id ? updated : item)));
      toast.success(
        nextStatus === 'closed' ? 'Poll closed successfully.' : 'Poll reopened successfully.'
      );
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to update poll status.'));
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deletePoll(deleteTarget.id, userId);
      setPolls((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      toast.success('Poll deleted permanently.');
      setDeleteTarget(null);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to delete poll.'));
    } finally {
      setDeleting(false);
    }
  };

  const openEditModal = (poll) => {
    setEditTarget(poll);
    setEditQuestion(poll.question);
    setEditDescription(poll.description || '');
    setEditCategory(poll.category || 'General');
    setEditExpiresAt(toDateTimeLocalValue(poll.expires_at));
    setEditOptions(poll.options.map((opt) => opt.option_text));
  };

  const handleEditOptionChange = (index, value) => {
    setEditOptions((prev) => prev.map((opt, idx) => (idx === index ? value : opt)));
  };

  const handleAddEditOption = () => {
    if (editOptions.length >= 15) return;
    setEditOptions((prev) => [...prev, '']);
  };

  const handleRemoveEditOption = (index) => {
    if (editOptions.length <= 2) return;
    setEditOptions((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editTarget) return;

    if (!editQuestion.trim()) {
      toast.error('Poll question cannot be empty.');
      return;
    }

    const canEditOptions = editTarget.total_votes === 0;
    const payload = {
      question: editQuestion.trim(),
      description: editDescription.trim(),
      category: editCategory,
      expires_at: editExpiresAt ? new Date(editExpiresAt).toISOString() : null,
      created_by: userId,
    };

    if (canEditOptions) {
      const cleaned = editOptions.map((o) => o.trim());
      if (cleaned.length < 2 || cleaned.some((o) => !o)) {
        toast.error('Provide at least two non-empty options.');
        return;
      }
      if (new Set(cleaned.map((o) => o.toLowerCase())).size !== cleaned.length) {
        toast.error('Duplicate options are not allowed.');
        return;
      }
      payload.options = cleaned;
    }

    setSavingEdit(true);
    try {
      const updated = await updatePoll(editTarget.id, payload);
      setPolls((prev) => prev.map((item) => (item.id === editTarget.id ? updated : item)));
      toast.success('Poll updated successfully.');
      setEditTarget(null);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to update poll.'));
    } finally {
      setSavingEdit(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading your polls..." fullPage />;
  }

  if (error) {
    return <ErrorState title="Could not load My Polls" message={error} onRetry={loadMyPolls} />;
  }

  return (
    <div className="page-stack">
      <div className="results-summary-bar">
        <div>
          <p className="text-muted text-sm">
            You have created <strong>{polls.length}</strong>{' '}
            {polls.length === 1 ? 'poll' : 'polls'} from this browser profile.
          </p>
        </div>
        <Link to="/create" className="btn btn--primary btn--sm">
          <PlusCircle size={15} />
          Create New Poll
        </Link>
      </div>

      {polls.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="You haven't created any polls yet"
          description="Create your first poll to manage its status, edit details, and monitor live voting."
          action={
            <Link to="/create" className="btn btn--primary">
              <PlusCircle size={16} /> Create Your First Poll
            </Link>
          }
        />
      ) : (
        <div className="my-polls-list">
          {polls.map((poll) => {
            const isActive = poll.status === 'active';

            return (
              <article key={poll.id} className="card my-poll-card">
                <div className="my-poll-card__main">
                  <div className="my-poll-card__badges">
                    <span className="badge badge--category">{poll.category}</span>
                    <span className={`badge ${isActive ? 'badge--active' : 'badge--closed'}`}>
                      <span className="status-dot" />
                      {isActive ? 'Active' : 'Closed'}
                    </span>
                  </div>

                  <h3 className="my-poll-card__title">{poll.question}</h3>
                  {poll.description && (
                    <p className="my-poll-card__description">{poll.description}</p>
                  )}

                  <div className="my-poll-card__meta">
                    <span>
                      <Users size={14} /> <strong>{poll.total_votes}</strong>{' '}
                      {poll.total_votes === 1 ? 'vote' : 'votes'}
                    </span>
                    <span>
                      <Calendar size={14} /> Created {formatDate(poll.created_at)}
                    </span>
                    {poll.expires_at && (
                      <span>Expires {formatDate(poll.expires_at)}</span>
                    )}
                  </div>
                </div>

                <div className="my-poll-card__actions">
                  <Link to={`/polls/${poll.id}`} className="btn btn--primary btn--sm">
                    <BarChart3 size={15} />
                    View Results
                  </Link>

                  <button
                    type="button"
                    className="btn btn--secondary btn--sm"
                    onClick={() => openEditModal(poll)}
                  >
                    <Edit3 size={15} />
                    Edit
                  </button>

                  <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    onClick={() => handleToggleStatus(poll)}
                  >
                    {isActive ? <Lock size={15} /> : <Unlock size={15} />}
                    {isActive ? 'Close Poll' : 'Reopen'}
                  </button>

                  <button
                    type="button"
                    className="btn btn--danger-soft btn--sm"
                    onClick={() => setDeleteTarget(poll)}
                  >
                    <Trash2 size={15} />
                    Delete
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        variant="danger"
        title="Delete Poll?"
        message={
          deleteTarget
            ? `This will permanently delete "${deleteTarget.question}" along with all ${deleteTarget.total_votes} recorded votes. This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Poll"
        isLoading={deleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />

      {editTarget && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="edit-poll-title">
          <div className="modal-card modal-card--lg">
            <div className="modal-card__header">
              <h3 id="edit-poll-title" className="modal-card__title">
                Edit Poll Details
              </h3>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setEditTarget(null)}
                aria-label="Close edit modal"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="form-stack">
              <div className="form-group">
                <label htmlFor="edit-question" className="form-label">
                  Poll Question
                </label>
                <input
                  id="edit-question"
                  type="text"
                  className="form-input"
                  value={editQuestion}
                  onChange={(e) => setEditQuestion(e.target.value)}
                  maxLength={300}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="edit-description" className="form-label">
                  Description
                </label>
                <textarea
                  id="edit-description"
                  className="form-textarea"
                  rows={2}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  maxLength={600}
                />
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label htmlFor="edit-category" className="form-label">
                    Category
                  </label>
                  <select
                    id="edit-category"
                    className="form-select form-select--full"
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value)}
                  >
                    {POLL_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="edit-expiry" className="form-label">
                    Expiration Date
                  </label>
                  <input
                    id="edit-expiry"
                    type="datetime-local"
                    className="form-input"
                    value={editExpiresAt}
                    onChange={(e) => setEditExpiresAt(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">
                  Answer Options{' '}
                  {editTarget.total_votes > 0 && (
                    <span className="text-muted text-xs">
                      (Locked because votes have already been submitted)
                    </span>
                  )}
                </label>

                <div className="options-builder">
                  {editOptions.map((opt, index) => (
                    <div key={index} className="option-input-row">
                      <span className="option-input-row__badge">
                        {String.fromCharCode(65 + index)}
                      </span>
                      <input
                        type="text"
                        className="form-input"
                        value={opt}
                        disabled={editTarget.total_votes > 0}
                        onChange={(e) => handleEditOptionChange(index, e.target.value)}
                      />
                      {editTarget.total_votes === 0 && (
                        <button
                          type="button"
                          className="icon-btn icon-btn--danger"
                          disabled={editOptions.length <= 2}
                          onClick={() => handleRemoveEditOption(index)}
                          aria-label={`Remove option ${index + 1}`}
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                {editTarget.total_votes === 0 && editOptions.length < 15 && (
                  <button
                    type="button"
                    className="btn btn--secondary btn--sm add-option-btn"
                    onClick={handleAddEditOption}
                  >
                    <Plus size={15} /> Add Option
                  </button>
                )}
              </div>

              <div className="modal-card__actions">
                <button
                  type="button"
                  className="btn btn--ghost"
                  onClick={() => setEditTarget(null)}
                  disabled={savingEdit}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn--primary" disabled={savingEdit}>
                  {savingEdit ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

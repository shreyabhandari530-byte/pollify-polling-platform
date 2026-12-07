import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CalendarClock,
  Info,
  Plus,
  PlusCircle,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { createPoll, getApiErrorMessage, POLL_CATEGORIES } from '../services/api';
import { useUser } from '../context/UserContext';
import { useToast } from '../context/ToastContext';

export default function CreatePollPage() {
  const navigate = useNavigate();
  const { userId, displayName } = useUser();
  const { toast } = useToast();

  const [question, setQuestion] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Technology');
  const [options, setOptions] = useState(['', '']);
  const [expiresAt, setExpiresAt] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const handleOptionChange = (index, value) => {
    setOptions((prev) => prev.map((opt, idx) => (idx === index ? value : opt)));
  };

  const handleAddOption = () => {
    if (options.length >= 15) {
      toast.warning('A poll can have up to 15 options.');
      return;
    }
    setOptions((prev) => [...prev, '']);
  };

  const handleRemoveOption = (index) => {
    if (options.length <= 2) {
      toast.warning('Minimum two answer options are required.');
      return;
    }
    setOptions((prev) => prev.filter((_, idx) => idx !== index));
  };

  const validateForm = () => {
    if (!question.trim()) {
      return 'Poll question cannot be empty.';
    }
    const trimmedOptions = options.map((opt) => opt.trim());
    if (trimmedOptions.length < 2) {
      return 'At least two answer options are required.';
    }
    if (trimmedOptions.some((opt) => opt.length === 0)) {
      return 'All answer options must be filled in. Remove or complete empty options.';
    }
    const seen = new Set();
    for (const opt of trimmedOptions) {
      const normalized = opt.toLowerCase();
      if (seen.has(normalized)) {
        return `Duplicate option detected: "${opt}". Please ensure all options are unique.`;
      }
      seen.add(normalized);
    }
    if (expiresAt) {
      const parsed = new Date(expiresAt);
      if (Number.isNaN(parsed.getTime()) || parsed.getTime() <= Date.now()) {
        return 'Expiration date must be set in the future.';
      }
    }
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationMessage = validateForm();
    if (validationMessage) {
      setFormError(validationMessage);
      toast.error(validationMessage);
      return;
    }

    setFormError('');
    setSubmitting(true);

    try {
      const created = await createPoll({
        question: question.trim(),
        description: description.trim(),
        category,
        options: options.map((opt) => opt.trim()),
        expires_at: expiresAt ? new Date(expiresAt).toISOString() : null,
        created_by: userId,
        creator_name: displayName,
      });

      toast.success('Poll published successfully!');
      navigate(`/polls/${created.id}`);
    } catch (err) {
      const message = getApiErrorMessage(err, 'Failed to create poll.');
      setFormError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="create-layout">
      <form className="card create-form" onSubmit={handleSubmit} noValidate>
        <div className="create-form__header">
          <div className="feature-card__icon">
            <Sparkles size={20} />
          </div>
          <div>
            <h2 className="section-heading">Poll Builder</h2>
            <p className="text-muted text-sm">
              Fill out the details below to publish a live poll to SQLite.
            </p>
          </div>
        </div>

        {formError && (
          <div className="alert-banner alert-banner--error" role="alert">
            {formError}
          </div>
        )}

        <div className="form-group">
          <label htmlFor="poll-question" className="form-label">
            Poll Question <span className="required-star">*</span>
          </label>
          <input
            id="poll-question"
            type="text"
            className="form-input"
            placeholder="e.g., What feature should we prioritize in Q3?"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            maxLength={300}
            required
          />
          <span className="form-hint">{question.length}/300 characters</span>
        </div>

        <div className="form-group">
          <label htmlFor="poll-description" className="form-label">
            Description <span className="text-muted">(Optional)</span>
          </label>
          <textarea
            id="poll-description"
            className="form-textarea"
            rows={3}
            placeholder="Provide helpful context or background for voters..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={600}
          />
        </div>

        <div className="form-row-2">
          <div className="form-group">
            <label htmlFor="poll-category" className="form-label">
              Category
            </label>
            <select
              id="poll-category"
              className="form-select form-select--full"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {POLL_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="poll-expiry" className="form-label">
              <CalendarClock size={15} /> Expiration Date{' '}
              <span className="text-muted">(Optional)</span>
            </label>
            <input
              id="poll-expiry"
              type="datetime-local"
              className="form-input"
              value={expiresAt}
              onChange={(e) => setExpiresAt(e.target.value)}
            />
          </div>
        </div>

        <div className="form-group">
          <div className="options-header">
            <label className="form-label">
              Answer Options <span className="required-star">*</span>
            </label>
            <span className="text-muted text-xs">{options.length} / 15 options (min 2)</span>
          </div>

          <div className="options-builder">
            {options.map((option, index) => (
              <div key={index} className="option-input-row">
                <span className="option-input-row__badge">
                  {String.fromCharCode(65 + index)}
                </span>
                <input
                  type="text"
                  className="form-input"
                  placeholder={`Option ${index + 1}`}
                  value={option}
                  onChange={(e) => handleOptionChange(index, e.target.value)}
                  maxLength={160}
                  aria-label={`Answer option ${index + 1}`}
                />
                <button
                  type="button"
                  className="icon-btn icon-btn--danger"
                  onClick={() => handleRemoveOption(index)}
                  disabled={options.length <= 2}
                  title={
                    options.length <= 2
                      ? 'Minimum 2 options required'
                      : `Remove option ${index + 1}`
                  }
                  aria-label={`Remove option ${index + 1}`}
                >
                  <Trash2 size={17} />
                </button>
              </div>
            ))}
          </div>

          <button
            type="button"
            className="btn btn--secondary btn--sm add-option-btn"
            onClick={handleAddOption}
            disabled={options.length >= 15}
          >
            <Plus size={16} />
            Add Another Option
          </button>
        </div>

        <div className="create-form__footer">
          <button
            type="button"
            className="btn btn--ghost"
            onClick={() => navigate('/explore')}
            disabled={submitting}
          >
            Cancel
          </button>
          <button type="submit" className="btn btn--primary" disabled={submitting}>
            <PlusCircle size={18} />
            {submitting ? 'Creating Poll...' : 'Create Poll'}
          </button>
        </div>
      </form>

      <aside className="card create-tips">
        <div className="create-tips__header">
          <Info size={18} />
          <h3>Tips for Better Polls</h3>
        </div>
        <ul className="create-tips__list">
          <li>Keep your question focused and unbiased for accurate community results.</li>
          <li>Provide distinct, non-overlapping answer options (minimum 2 required).</li>
          <li>Set an expiration date if your survey is tied to an event or deadline.</li>
          <li>
            Once published, every voter is limited to one vote per poll enforced directly by SQLite.
          </li>
        </ul>
      </aside>
    </div>
  );
}

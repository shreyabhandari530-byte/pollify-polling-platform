import { useState, useEffect } from 'react';
import { ShieldCheck, User, X } from 'lucide-react';
import { useUser } from '../context/UserContext';
import { useToast } from '../context/ToastContext';

export default function UserProfileModal({ isOpen, onClose }) {
  const { userId, displayName, role, initials, updateProfile } = useUser();
  const { toast } = useToast();
  const [nameInput, setNameInput] = useState(displayName);
  const [roleInput, setRoleInput] = useState(role);

  useEffect(() => {
    if (isOpen) {
      setNameInput(displayName);
      setRoleInput(role);
    }
  }, [isOpen, displayName, role]);

  if (!isOpen) return null;

  const handleSave = (e) => {
    e.preventDefault();
    if (!nameInput.trim()) {
      toast.error('Display name cannot be empty.');
      return;
    }
    updateProfile({
      displayName: nameInput.trim(),
      role: roleInput.trim() || 'Poll Organizer',
    });
    toast.success('Profile updated.');
    onClose();
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="profile-title">
      <div className="modal-card">
        <div className="modal-card__header">
          <div className="profile-modal__identity">
            <div className="avatar-circle avatar-circle--lg">{initials}</div>
            <div>
              <h3 id="profile-title" className="modal-card__title">
                Your Pollify Profile
              </h3>
              <p className="text-muted text-sm">Customize your creator identity</p>
            </div>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close profile">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSave} className="form-stack">
          <div className="form-group">
            <label htmlFor="profile-name" className="form-label">
              <User size={15} /> Display Name
            </label>
            <input
              id="profile-name"
              type="text"
              className="form-input"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              maxLength={40}
              placeholder="Enter your name"
            />
          </div>

          <div className="form-group">
            <label htmlFor="profile-role" className="form-label">
              Role / Title
            </label>
            <input
              id="profile-role"
              type="text"
              className="form-input"
              value={roleInput}
              onChange={(e) => setRoleInput(e.target.value)}
              maxLength={40}
              placeholder="e.g., Product Manager"
            />
          </div>

          <div className="voter-id-box">
            <div className="voter-id-box__header">
              <ShieldCheck size={16} />
              <span>Persistent Voter &amp; Creator ID</span>
            </div>
            <code className="voter-id-box__code">{userId}</code>
            <p className="text-muted text-xs">
              Stored securely in your browser and enforced by SQLite to prevent duplicate votes.
            </p>
          </div>

          <div className="modal-card__actions">
            <button type="button" className="btn btn--ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn--primary">
              Save Profile
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

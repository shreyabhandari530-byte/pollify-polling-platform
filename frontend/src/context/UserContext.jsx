import { createContext, useContext, useState } from 'react';

const VOTER_ID_KEY = 'pollify_voter_id';
const PROFILE_KEY = 'pollify_user_profile';

const UserContext = createContext(null);

function generatePersistentId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `usr_${crypto.randomUUID()}`;
  }
  return `usr_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

function getOrCreateUserId() {
  let existing = localStorage.getItem(VOTER_ID_KEY);
  if (!existing) {
    existing = generatePersistentId();
    localStorage.setItem(VOTER_ID_KEY, existing);
  }
  return existing;
}

function loadStoredProfile(userId) {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.displayName === 'string') {
        return parsed;
      }
    }
  } catch {
    // Fallback to default profile
  }
  const shortTag = userId.slice(-4).toUpperCase();
  const defaultProfile = {
    displayName: `Creator #${shortTag}`,
    role: 'Poll Organizer',
  };
  localStorage.setItem(PROFILE_KEY, JSON.stringify(defaultProfile));
  return defaultProfile;
}

export function UserProvider({ children }) {
  const [userId] = useState(() => getOrCreateUserId());
  const [profile, setProfile] = useState(() => loadStoredProfile(userId));

  const updateProfile = (updates) => {
    setProfile((prev) => {
      const next = {
        ...prev,
        ...updates,
        displayName: (updates.displayName ?? prev.displayName).trim() || prev.displayName,
      };
      localStorage.setItem(PROFILE_KEY, JSON.stringify(next));
      return next;
    });
  };

  const initials = profile.displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('') || 'PF';

  return (
    <UserContext.Provider
      value={{
        userId,
        voterId: userId,
        displayName: profile.displayName,
        role: profile.role,
        initials,
        updateProfile,
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return ctx;
}

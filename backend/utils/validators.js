/**
 * Custom application error with HTTP status code.
 */
class AppError extends Error {
  constructor(message, statusCode = 500, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
    this.isOperational = true;
  }
}

/**
 * Compute effective poll status considering manual status and expiration timestamp.
 */
function getEffectiveStatus(poll) {
  if (!poll) return 'closed';
  if (poll.status === 'closed') return 'closed';
  if (poll.expires_at) {
    const expiryTime = new Date(poll.expires_at).getTime();
    if (!Number.isNaN(expiryTime) && expiryTime <= Date.now()) {
      return 'closed';
    }
  }
  return 'active';
}

/**
 * Validate and sanitize poll creation/update options.
 */
function validatePollOptions(options) {
  if (!Array.isArray(options)) {
    throw new AppError('Options must be provided as an array.', 400);
  }

  const cleaned = options.map((opt) =>
    typeof opt === 'string' ? opt.trim() : String(opt?.option_text || '').trim()
  );

  if (cleaned.some((opt) => opt.length === 0)) {
    throw new AppError('Poll options cannot be empty.', 400);
  }

  if (cleaned.length < 2) {
    throw new AppError('At least two answer options are required.', 400);
  }

  if (cleaned.length > 15) {
    throw new AppError('A poll cannot have more than 15 options.', 400);
  }

  const seen = new Set();
  for (const opt of cleaned) {
    const normalized = opt.toLowerCase();
    if (seen.has(normalized)) {
      throw new AppError(`Duplicate option detected: "${opt}". All options must be unique.`, 400);
    }
    seen.add(normalized);
  }

  return cleaned;
}

/**
 * Validate an optional expiration date string.
 */
function validateExpirationDate(expiresAt, { requireFuture = false } = {}) {
  if (expiresAt === undefined || expiresAt === null || expiresAt === '') {
    return null;
  }

  const parsed = new Date(expiresAt);
  if (Number.isNaN(parsed.getTime())) {
    throw new AppError('Invalid expiration date format.', 400);
  }

  if (requireFuture && parsed.getTime() <= Date.now()) {
    throw new AppError('Expiration date must be in the future.', 400);
  }

  return parsed.toISOString();
}

module.exports = {
  AppError,
  getEffectiveStatus,
  validatePollOptions,
  validateExpirationDate,
};

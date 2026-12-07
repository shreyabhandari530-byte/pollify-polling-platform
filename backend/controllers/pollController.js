const db = require('../database/db');
const { hydratePoll } = require('../utils/pollFormatter');
const {
  AppError,
  getEffectiveStatus,
  validatePollOptions,
  validateExpirationDate,
} = require('../utils/validators');

/**
 * POST /api/polls - Create a new poll with options inside a transaction.
 */
function createPoll(req, res) {
  const {
    question,
    description = '',
    category = 'General',
    options,
    expires_at = null,
    created_by = 'anonymous',
    creator_name = 'Pollify User',
  } = req.body || {};

  const trimmedQuestion = typeof question === 'string' ? question.trim() : '';
  if (!trimmedQuestion) {
    throw new AppError('Poll question is required and cannot be empty.', 400);
  }
  if (trimmedQuestion.length > 300) {
    throw new AppError('Poll question must be 300 characters or fewer.', 400);
  }

  const trimmedDescription = typeof description === 'string' ? description.trim() : '';
  const trimmedCategory =
    typeof category === 'string' && category.trim() ? category.trim() : 'General';
  const trimmedCreator =
    typeof created_by === 'string' && created_by.trim() ? created_by.trim() : 'anonymous';
  const trimmedCreatorName =
    typeof creator_name === 'string' && creator_name.trim()
      ? creator_name.trim().slice(0, 60)
      : 'Pollify User';

  const validatedOptions = validatePollOptions(options);
  const validatedExpiry = validateExpirationDate(expires_at, { requireFuture: true });
  const nowIso = new Date().toISOString();

  const createPollTx = db.transaction(() => {
    const insertPoll = db.prepare(`
      INSERT INTO polls (question, description, category, created_by, creator_name, created_at, expires_at, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'active')
    `);

    const pollResult = insertPoll.run(
      trimmedQuestion,
      trimmedDescription,
      trimmedCategory,
      trimmedCreator,
      trimmedCreatorName,
      nowIso,
      validatedExpiry
    );

    const pollId = pollResult.lastInsertRowid;
    const insertOption = db.prepare('INSERT INTO options (poll_id, option_text) VALUES (?, ?)');

    for (const optionText of validatedOptions) {
      insertOption.run(pollId, optionText);
    }

    return pollId;
  });

  const newPollId = createPollTx();
  const pollRow = db.prepare('SELECT * FROM polls WHERE id = ?').get(newPollId);
  const hydrated = hydratePoll(pollRow, trimmedCreator);

  res.status(201).json({
    success: true,
    message: 'Poll created successfully.',
    data: hydrated,
  });
}

/**
 * GET /api/polls - Retrieve all polls with optional search, category, status, and creator filters.
 */
function getAllPolls(req, res) {
  const { search = '', category = '', status = '', created_by = '', voter_id = '' } = req.query;
  const effectiveVoterId = voter_id || req.headers['x-voter-id'] || null;

  const conditions = [];
  const params = [];

  if (search && search.trim()) {
    const pattern = `%${search.trim()}%`;
    conditions.push('(question LIKE ? OR description LIKE ? OR category LIKE ?)');
    params.push(pattern, pattern, pattern);
  }

  if (category && category.trim() && category.trim().toLowerCase() !== 'all') {
    conditions.push('LOWER(category) = LOWER(?)');
    params.push(category.trim());
  }

  if (created_by && created_by.trim()) {
    conditions.push('created_by = ?');
    params.push(created_by.trim());
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const pollRows = db
    .prepare(`SELECT * FROM polls ${whereClause} ORDER BY datetime(created_at) DESC, id DESC`)
    .all(...params);

  let polls = pollRows.map((row) => hydratePoll(row, effectiveVoterId));

  if (status && status.trim() && status.trim().toLowerCase() !== 'all') {
    const targetStatus = status.trim().toLowerCase();
    polls = polls.filter((poll) => poll.status === targetStatus);
  }

  res.json({
    success: true,
    count: polls.length,
    data: polls,
  });
}

/**
 * GET /api/polls/:id - Retrieve a single poll with options, counts, and voter state.
 */
function getPollById(req, res) {
  const pollId = Number(req.params.id);
  if (!Number.isInteger(pollId) || pollId <= 0) {
    throw new AppError('Invalid poll ID.', 400);
  }

  const pollRow = db.prepare('SELECT * FROM polls WHERE id = ?').get(pollId);
  if (!pollRow) {
    throw new AppError('Poll not found.', 404);
  }

  const voterId = req.query.voter_id || req.headers['x-voter-id'] || null;
  const hydrated = hydratePoll(pollRow, voterId);

  res.json({
    success: true,
    data: hydrated,
  });
}

/**
 * PUT /api/polls/:id - Update poll details (and options if no votes have been cast yet).
 */
function updatePoll(req, res) {
  const pollId = Number(req.params.id);
  if (!Number.isInteger(pollId) || pollId <= 0) {
    throw new AppError('Invalid poll ID.', 400);
  }

  const existing = db.prepare('SELECT * FROM polls WHERE id = ?').get(pollId);
  if (!existing) {
    throw new AppError('Poll not found.', 404);
  }

  const requesterId = req.body?.created_by || req.headers['x-user-id'];
  if (requesterId && existing.created_by !== requesterId) {
    throw new AppError('You do not have permission to edit this poll.', 403);
  }

  const { question, description, category, expires_at, options } = req.body || {};

  const updatedQuestion =
    question !== undefined ? String(question).trim() : existing.question;
  if (!updatedQuestion) {
    throw new AppError('Poll question cannot be empty.', 400);
  }

  const updatedDescription =
    description !== undefined ? String(description).trim() : existing.description;
  const updatedCategory =
    category !== undefined && String(category).trim()
      ? String(category).trim()
      : existing.category;

  let updatedExpiry = existing.expires_at;
  if (expires_at !== undefined) {
    updatedExpiry = validateExpirationDate(expires_at, { requireFuture: false });
  }

  const voteCountRow = db
    .prepare('SELECT COUNT(*) AS count FROM votes WHERE poll_id = ?')
    .get(pollId);
  const hasExistingVotes = Number(voteCountRow.count) > 0;

  let validatedOptions = null;
  if (options !== undefined) {
    const candidateOptions = validatePollOptions(options);
    const currentOptions = db
      .prepare('SELECT option_text FROM options WHERE poll_id = ? ORDER BY id ASC')
      .all(pollId)
      .map((o) => o.option_text);

    const optionsChanged =
      candidateOptions.length !== currentOptions.length ||
      candidateOptions.some((text, idx) => text !== currentOptions[idx]);

    if (optionsChanged) {
      if (hasExistingVotes) {
        throw new AppError(
          'Answer options cannot be modified once votes have been submitted.',
          400
        );
      }
      validatedOptions = candidateOptions;
    }
  }

  const updateTx = db.transaction(() => {
    db.prepare(
      `
      UPDATE polls
      SET question = ?, description = ?, category = ?, expires_at = ?
      WHERE id = ?
      `
    ).run(updatedQuestion, updatedDescription, updatedCategory, updatedExpiry, pollId);

    if (validatedOptions) {
      db.prepare('DELETE FROM options WHERE poll_id = ?').run(pollId);
      const insertOption = db.prepare('INSERT INTO options (poll_id, option_text) VALUES (?, ?)');
      for (const optText of validatedOptions) {
        insertOption.run(pollId, optText);
      }
    }
  });

  updateTx();

  const updatedRow = db.prepare('SELECT * FROM polls WHERE id = ?').get(pollId);
  const voterId = req.query.voter_id || req.headers['x-voter-id'] || requesterId || null;

  res.json({
    success: true,
    message: 'Poll updated successfully.',
    data: hydratePoll(updatedRow, voterId),
  });
}

/**
 * DELETE /api/polls/:id - Delete a poll and cascade delete options and votes.
 */
function deletePoll(req, res) {
  const pollId = Number(req.params.id);
  if (!Number.isInteger(pollId) || pollId <= 0) {
    throw new AppError('Invalid poll ID.', 400);
  }

  const existing = db.prepare('SELECT * FROM polls WHERE id = ?').get(pollId);
  if (!existing) {
    throw new AppError('Poll not found.', 404);
  }

  const requesterId = req.query.created_by || req.body?.created_by || req.headers['x-user-id'];
  if (requesterId && existing.created_by !== requesterId) {
    throw new AppError('You do not have permission to delete this poll.', 403);
  }

  db.prepare('DELETE FROM polls WHERE id = ?').run(pollId);

  res.json({
    success: true,
    message: 'Poll deleted successfully.',
    data: { id: pollId },
  });
}

/**
 * PATCH /api/polls/:id/close - Close or reopen a poll.
 */
function togglePollStatus(req, res) {
  const pollId = Number(req.params.id);
  if (!Number.isInteger(pollId) || pollId <= 0) {
    throw new AppError('Invalid poll ID.', 400);
  }

  const existing = db.prepare('SELECT * FROM polls WHERE id = ?').get(pollId);
  if (!existing) {
    throw new AppError('Poll not found.', 404);
  }

  const requesterId = req.body?.created_by || req.headers['x-user-id'];
  if (requesterId && existing.created_by !== requesterId) {
    throw new AppError('You do not have permission to change this poll status.', 403);
  }

  const currentEffective = getEffectiveStatus(existing);
  const requestedStatus = req.body?.status;

  let nextStatus;
  if (requestedStatus === 'active' || requestedStatus === 'closed') {
    nextStatus = requestedStatus;
  } else {
    nextStatus = currentEffective === 'active' ? 'closed' : 'active';
  }

  // If reopening a poll whose expiration date is already in the past, clear the old expiration
  let nextExpiresAt = existing.expires_at;
  if (nextStatus === 'active' && existing.expires_at) {
    const expiryMs = new Date(existing.expires_at).getTime();
    if (!Number.isNaN(expiryMs) && expiryMs <= Date.now()) {
      nextExpiresAt = null;
    }
  }

  db.prepare('UPDATE polls SET status = ?, expires_at = ? WHERE id = ?').run(
    nextStatus,
    nextExpiresAt,
    pollId
  );

  const updatedRow = db.prepare('SELECT * FROM polls WHERE id = ?').get(pollId);
  const voterId = req.query.voter_id || req.headers['x-voter-id'] || requesterId || null;

  res.json({
    success: true,
    message: nextStatus === 'closed' ? 'Poll closed successfully.' : 'Poll reopened successfully.',
    data: hydratePoll(updatedRow, voterId),
  });
}

module.exports = {
  createPoll,
  getAllPolls,
  getPollById,
  updatePoll,
  deletePoll,
  togglePollStatus,
};

const db = require('../database/db');
const { hydratePoll } = require('../utils/pollFormatter');
const { AppError, getEffectiveStatus } = require('../utils/validators');

/**
 * POST /api/polls/:id/vote - Submit a vote using a database transaction
 * and enforce one-vote-per-poll uniqueness at the SQLite constraint level.
 */
function submitVote(req, res) {
  const pollId = Number(req.params.id);
  if (!Number.isInteger(pollId) || pollId <= 0) {
    throw new AppError('Invalid poll ID.', 400);
  }

  const optionId = Number(req.body?.option_id);
  if (!Number.isInteger(optionId) || optionId <= 0) {
    throw new AppError('A valid option_id is required.', 400);
  }

  const rawVoterId = req.body?.voter_id || req.headers['x-voter-id'];
  const voterId = typeof rawVoterId === 'string' ? rawVoterId.trim() : '';
  if (!voterId) {
    throw new AppError('A valid voter_id is required to submit a vote.', 400);
  }

  const castVoteTx = db.transaction(() => {
    const poll = db.prepare('SELECT * FROM polls WHERE id = ?').get(pollId);
    if (!poll) {
      throw new AppError('Poll not found.', 404);
    }

    const effectiveStatus = getEffectiveStatus(poll);
    if (effectiveStatus !== 'active') {
      throw new AppError('This poll is closed or expired and is no longer accepting votes.', 400);
    }

    const option = db
      .prepare('SELECT id, poll_id FROM options WHERE id = ? AND poll_id = ?')
      .get(optionId, pollId);

    if (!option) {
      throw new AppError('Selected option does not belong to this poll.', 400);
    }

    const nowIso = new Date().toISOString();
    db.prepare(
      'INSERT INTO votes (poll_id, option_id, voter_id, created_at) VALUES (?, ?, ?, ?)'
    ).run(pollId, optionId, voterId, nowIso);
  });

  castVoteTx();

  const pollRow = db.prepare('SELECT * FROM polls WHERE id = ?').get(pollId);
  const hydrated = hydratePoll(pollRow, voterId);

  res.status(201).json({
    success: true,
    message: 'Your vote has been recorded!',
    data: hydrated,
  });
}

/**
 * GET /api/polls/:id/results - Retrieve live poll results calculated from SQLite.
 */
function getPollResults(req, res) {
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
    data: {
      poll_id: hydrated.id,
      question: hydrated.question,
      status: hydrated.status,
      total_votes: hydrated.total_votes,
      options: hydrated.options,
      leading_option_ids: hydrated.leading_option_ids,
      has_voted: hydrated.has_voted,
      user_voted_option_id: hydrated.user_voted_option_id,
      updated_at: new Date().toISOString(),
    },
  });
}

module.exports = {
  submitVote,
  getPollResults,
};

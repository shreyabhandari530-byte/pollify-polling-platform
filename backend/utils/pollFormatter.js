const db = require('../database/db');
const { getEffectiveStatus } = require('./validators');
const { allocatePercentages } = require('./percentages');

/**
 * Build a complete hydrated poll object with options, vote counts,
 * percentages, winner indicators, and voter participation status.
 */
function hydratePoll(poll, voterId = null) {
  if (!poll) return null;

  const effectiveStatus = getEffectiveStatus(poll);
  const isExpired =
    Boolean(poll.expires_at) &&
    !Number.isNaN(new Date(poll.expires_at).getTime()) &&
    new Date(poll.expires_at).getTime() <= Date.now();

  const optionRows = db
    .prepare(
      `
      SELECT
        o.id,
        o.poll_id,
        o.option_text,
        COUNT(v.id) AS vote_count
      FROM options o
      LEFT JOIN votes v ON v.option_id = o.id
      WHERE o.poll_id = ?
      GROUP BY o.id
      ORDER BY o.id ASC
      `
    )
    .all(poll.id);

  const totalVotes = optionRows.reduce((sum, row) => sum + Number(row.vote_count), 0);
  const maxVotes = optionRows.reduce((max, row) => Math.max(max, Number(row.vote_count)), 0);
  const percentages = allocatePercentages(optionRows.map((row) => Number(row.vote_count)));

  const options = optionRows.map((row, idx) => {
    const votes = Number(row.vote_count);
    const percentage = totalVotes > 0 ? percentages[idx] : 0;
    const isWinner = totalVotes > 0 && votes === maxVotes;

    return {
      id: row.id,
      poll_id: row.poll_id,
      option_text: row.option_text,
      votes,
      percentage,
      is_winner: isWinner,
    };
  });

  const leadingOptionIds = options.filter((opt) => opt.is_winner).map((opt) => opt.id);

  let userVotedOptionId = null;
  if (voterId) {
    const existingVote = db
      .prepare('SELECT option_id FROM votes WHERE poll_id = ? AND voter_id = ?')
      .get(poll.id, String(voterId));
    if (existingVote) {
      userVotedOptionId = existingVote.option_id;
    }
  }

  return {
    id: poll.id,
    question: poll.question,
    description: poll.description,
    category: poll.category,
    created_by: poll.created_by,
    creator_name: poll.creator_name,
    created_at: poll.created_at,
    expires_at: poll.expires_at,
    status: effectiveStatus,
    raw_status: poll.status,
    is_expired: isExpired,
    total_votes: totalVotes,
    options,
    leading_option_ids: leadingOptionIds,
    has_voted: userVotedOptionId !== null,
    user_voted_option_id: userVotedOptionId,
  };
}

module.exports = {
  hydratePoll,
};

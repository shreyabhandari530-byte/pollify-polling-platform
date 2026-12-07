const db = require('../database/db');
const { hydratePoll } = require('../utils/pollFormatter');
const { getEffectiveStatus } = require('../utils/validators');
const { allocatePercentages } = require('../utils/percentages');

const PRIMARY_DASHBOARD_CATEGORIES = [
  'Technology',
  'Education',
  'Entertainment',
  'Sports',
  'Lifestyle',
  'Other',
];

const WEEKDAYS = [
  { key: 1, day: 'Monday', shortDay: 'Mon' },
  { key: 2, day: 'Tuesday', shortDay: 'Tue' },
  { key: 3, day: 'Wednesday', shortDay: 'Wed' },
  { key: 4, day: 'Thursday', shortDay: 'Thu' },
  { key: 5, day: 'Friday', shortDay: 'Fri' },
  { key: 6, day: 'Saturday', shortDay: 'Sat' },
  { key: 0, day: 'Sunday', shortDay: 'Sun' },
];

/**
 * GET /api/dashboard/stats - Aggregate real-time statistics from SQLite.
 */
function getDashboardStats(req, res) {
  const allPolls = db.prepare('SELECT * FROM polls').all();
  const totalVotesRow = db.prepare('SELECT COUNT(*) AS count FROM votes').get();

  let activePolls = 0;
  let completedPolls = 0;

  for (const poll of allPolls) {
    if (getEffectiveStatus(poll) === 'active') {
      activePolls += 1;
    } else {
      completedPolls += 1;
    }
  }

  const categoryRows = db
    .prepare(
      `
      SELECT
        p.category,
        COUNT(DISTINCT p.id) AS poll_count,
        COUNT(v.id) AS vote_count
      FROM polls p
      LEFT JOIN votes v ON v.poll_id = p.id
      GROUP BY p.category
      ORDER BY poll_count DESC, vote_count DESC
      `
    )
    .all();

  res.json({
    success: true,
    data: {
      totalPolls: allPolls.length,
      totalVotes: Number(totalVotesRow.count),
      activePolls,
      completedPolls,
      categoryBreakdown: categoryRows.map((row) => ({
        category: row.category,
        polls: Number(row.poll_count),
        votes: Number(row.vote_count),
      })),
    },
  });
}

/**
 * GET /api/dashboard/recent - Fetch recently created polls and recent voting activity.
 */
function getRecentActivity(req, res) {
  const voterId = req.query.voter_id || req.headers['x-voter-id'] || null;

  const recentPollRows = db
    .prepare('SELECT * FROM polls ORDER BY datetime(created_at) DESC, id DESC LIMIT 6')
    .all();

  const recentPolls = recentPollRows.map((row) => hydratePoll(row, voterId));

  const recentVoteRows = db
    .prepare(
      `
      SELECT
        v.id,
        v.poll_id,
        v.option_id,
        v.voter_id,
        v.created_at,
        p.question AS poll_question,
        p.category AS poll_category,
        o.option_text AS option_text
      FROM votes v
      INNER JOIN polls p ON p.id = v.poll_id
      INNER JOIN options o ON o.id = v.option_id
      ORDER BY datetime(v.created_at) DESC, v.id DESC
      LIMIT 8
      `
    )
    .all();

  const recentVotes = recentVoteRows.map((row) => ({
    id: row.id,
    poll_id: row.poll_id,
    poll_question: row.poll_question,
    poll_category: row.poll_category,
    option_text: row.option_text,
    voter_tag: `Participant #${String(row.voter_id).slice(-4).toUpperCase()}`,
    created_at: row.created_at,
  }));

  res.json({
    success: true,
    data: {
      recentPolls,
      recentVotes,
    },
  });
}

/**
 * GET /api/dashboard/analytics - Compute real-time chart datasets directly from SQLite.
 */
function getDashboardAnalytics(_req, res) {
  const allPolls = db.prepare('SELECT id, category, created_at FROM polls ORDER BY datetime(created_at) ASC').all();
  const allVotes = db.prepare('SELECT id, poll_id, created_at FROM votes').all();

  // 1. Poll Category Distribution (Technology, Education, Entertainment, Sports, Lifestyle, Other)
  const bucketCounts = new Map(PRIMARY_DASHBOARD_CATEGORIES.map((cat) => [cat, 0]));
  for (const poll of allPolls) {
    const rawCat = String(poll.category || '').trim().toLowerCase();
    const matched = PRIMARY_DASHBOARD_CATEGORIES.slice(0, 5).find(
      (cat) => cat.toLowerCase() === rawCat
    );
    const targetBucket = matched || 'Other';
    bucketCounts.set(targetBucket, (bucketCounts.get(targetBucket) || 0) + 1);
  }

  const bucketList = PRIMARY_DASHBOARD_CATEGORIES.map((category) => ({
    category,
    count: bucketCounts.get(category) || 0,
  }));
  const pollPercentages = allocatePercentages(bucketList.map((item) => item.count));
  const pollCategoryDistribution =
    allPolls.length > 0
      ? bucketList.map((item, idx) => ({
          category: item.category,
          count: item.count,
          percentage: pollPercentages[idx],
        }))
      : [];

  // 2. Voting Distribution by Category (using actual poll categories with recorded votes)
  const votesByCategoryRows = db
    .prepare(
      `
      SELECT
        p.category AS category,
        COUNT(v.id) AS vote_count
      FROM polls p
      INNER JOIN votes v ON v.poll_id = p.id
      GROUP BY p.category
      ORDER BY vote_count DESC, p.category ASC
      `
    )
    .all();

  const votePercentages = allocatePercentages(
    votesByCategoryRows.map((row) => Number(row.vote_count))
  );
  const votingDistribution = votesByCategoryRows.map((row, idx) => ({
    category: row.category,
    votes: Number(row.vote_count),
    percentage: votePercentages[idx],
  }));

  // 3. Weekly Voting Activity (Monday to Sunday)
  const weekdayMap = new Map(WEEKDAYS.map((d) => [d.key, 0]));
  for (const vote of allVotes) {
    const parsed = new Date(vote.created_at);
    if (!Number.isNaN(parsed.getTime())) {
      const dayNum = parsed.getDay();
      weekdayMap.set(dayNum, (weekdayMap.get(dayNum) || 0) + 1);
    }
  }

  const weeklyVotingActivity =
    allVotes.length > 0
      ? WEEKDAYS.map((d) => ({
          day: d.day,
          shortDay: d.shortDay,
          votes: weekdayMap.get(d.key) || 0,
        }))
      : [];

  // 4. Poll Creation Trends over time (grouped by calendar day)
  const trendMap = new Map();
  for (const poll of allPolls) {
    const parsed = new Date(poll.created_at);
    if (Number.isNaN(parsed.getTime())) continue;
    const dateKey = parsed.toISOString().slice(0, 10);
    trendMap.set(dateKey, (trendMap.get(dateKey) || 0) + 1);
  }

  let cumulative = 0;
  const pollCreationTrends = Array.from(trendMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([dateKey, count]) => {
      cumulative += count;
      const dateObj = new Date(`${dateKey}T00:00:00Z`);
      const label = dateObj.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        timeZone: 'UTC',
      });
      return {
        date: dateKey,
        label,
        polls: count,
        cumulativePolls: cumulative,
      };
    });

  res.json({
    success: true,
    data: {
      totalPolls: allPolls.length,
      totalVotes: allVotes.length,
      pollCategoryDistribution,
      votingDistribution,
      weeklyVotingActivity,
      pollCreationTrends,
    },
  });
}

module.exports = {
  getDashboardStats,
  getRecentActivity,
  getDashboardAnalytics,
};

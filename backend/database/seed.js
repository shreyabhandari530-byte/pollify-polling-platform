const db = require('./db');

const SEED_CREATOR_ID = 'pollify_seed_creator';
const SEED_CREATOR_NAME = 'Pollify Editorial';

const now = Date.now();
const hoursAgo = (h) => new Date(now - h * 3600 * 1000).toISOString();
const daysFromNow = (d) => new Date(now + d * 24 * 3600 * 1000).toISOString();

const SAMPLE_POLLS = [
  {
    question: 'Which JavaScript framework do you prefer for building modern SaaS dashboards?',
    description:
      'Evaluating developer productivity, ecosystem maturity, and runtime performance for new web applications.',
    category: 'Technology',
    created_at: hoursAgo(72),
    expires_at: daysFromNow(14),
    status: 'active',
    options: [
      { text: 'React + Vite', votes: 18 },
      { text: 'Next.js', votes: 11 },
      { text: 'Vue 3', votes: 7 },
      { text: 'SvelteKit', votes: 5 },
    ],
  },
  {
    question: 'What is the most important factor when choosing an embedded database?',
    description:
      'Share what matters most to your engineering team when picking local or edge data storage.',
    category: 'Product',
    created_at: hoursAgo(48),
    expires_at: daysFromNow(21),
    status: 'active',
    options: [
      { text: 'Zero-config setup & reliability', votes: 14 },
      { text: 'ACID transactions & constraints', votes: 12 },
      { text: 'Read/write latency', votes: 9 },
      { text: 'Portable single-file backups', votes: 6 },
    ],
  },
  {
    question: 'Which UI theme style feels cleanest for data-heavy analytics tools?',
    description:
      'Help shape our upcoming design system update for charts, tables, and poll result cards.',
    category: 'Design',
    created_at: hoursAgo(30),
    expires_at: daysFromNow(10),
    status: 'active',
    options: [
      { text: 'Crisp light mode with indigo accents', votes: 16 },
      { text: 'High-contrast dark mode', votes: 13 },
      { text: 'Auto-synced with OS preference', votes: 9 },
    ],
  },
  {
    question: 'How does your team prefer to run weekly product retrospectives?',
    description:
      'Comparing async polling and live discussions across distributed engineering squads.',
    category: 'Business',
    created_at: hoursAgo(20),
    expires_at: daysFromNow(7),
    status: 'active',
    options: [
      { text: 'Async pre-meeting poll + 20m live sync', votes: 11 },
      { text: 'Fully synchronous video call', votes: 4 },
      { text: 'Written Slack / Notion thread only', votes: 6 },
    ],
  },
  {
    question: 'Which learning format helped you master full-stack API integration fastest?',
    description:
      'Survey for computer science students and early-career developers building portfolio projects.',
    category: 'Education',
    created_at: hoursAgo(12),
    expires_at: null,
    status: 'active',
    options: [
      { text: 'Building end-to-end CRUD projects', votes: 15 },
      { text: 'Interactive API documentation & sandboxes', votes: 8 },
      { text: 'Code reviews & pair programming', votes: 7 },
    ],
  },
  {
    question: 'Which day works best for the monthly Pollify community town hall?',
    description:
      'Voting for this month has concluded. Thank you to everyone who participated!',
    category: 'Community',
    created_at: hoursAgo(120),
    expires_at: null,
    status: 'closed',
    options: [
      { text: 'Wednesday 5:00 PM UTC', votes: 10 },
      { text: 'Thursday 4:00 PM UTC', votes: 14 },
      { text: 'Friday 3:00 PM UTC', votes: 5 },
    ],
  },
];

function runSeed() {
  const findExistingPoll = db.prepare(
    'SELECT id FROM polls WHERE question = ? AND created_by = ?'
  );
  const insertPoll = db.prepare(`
    INSERT INTO polls (question, description, category, created_by, creator_name, created_at, expires_at, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertOption = db.prepare(
    'INSERT INTO options (poll_id, option_text) VALUES (?, ?)'
  );
  const insertVote = db.prepare(`
    INSERT OR IGNORE INTO votes (poll_id, option_id, voter_id, created_at)
    VALUES (?, ?, ?, ?)
  `);

  let insertedPolls = 0;
  let skippedPolls = 0;
  let insertedVotes = 0;

  const seedTx = db.transaction(() => {
    SAMPLE_POLLS.forEach((sample, pollIdx) => {
      const existing = findExistingPoll.get(sample.question, SEED_CREATOR_ID);
      if (existing) {
        skippedPolls += 1;
        return;
      }

      const pollResult = insertPoll.run(
        sample.question,
        sample.description,
        sample.category,
        SEED_CREATOR_ID,
        SEED_CREATOR_NAME,
        sample.created_at,
        sample.expires_at,
        sample.status
      );

      const pollId = Number(pollResult.lastInsertRowid);
      insertedPolls += 1;

      let voterSeq = 1;
      sample.options.forEach((opt) => {
        const optResult = insertOption.run(pollId, opt.text);
        const optionId = Number(optResult.lastInsertRowid);

        for (let v = 0; v < opt.votes; v += 1) {
          const voterId = `seed_voter_p${pollIdx + 1}_${voterSeq}`;
          const voteTime = new Date(
            new Date(sample.created_at).getTime() + voterSeq * 8 * 60 * 1000
          ).toISOString();
          const res = insertVote.run(pollId, optionId, voterId, voteTime);
          insertedVotes += res.changes;
          voterSeq += 1;
        }
      });
    });
  });

  seedTx();

  console.log(
    `Pollify database seed complete: ${insertedPolls} poll(s) inserted, ${skippedPolls} existing poll(s) skipped, ${insertedVotes} sample vote(s) inserted.`
  );
}

runSeed();

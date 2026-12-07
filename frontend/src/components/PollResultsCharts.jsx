import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Activity, BarChart3, ListChecks, PieChart as PieIcon, Trophy, Vote } from 'lucide-react';
import EmptyState from './EmptyState';

const OPTION_COLORS = [
  '#6366f1', // Indigo
  '#3b82f6', // Blue
  '#10b981', // Emerald
  '#f59e0b', // Amber
  '#ec4899', // Rose
  '#8b5cf6', // Purple
  '#06b6d4', // Cyan
];

function PollOptionTooltip({ active, payload }) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0].payload || {};

  return (
    <div className="chart-tooltip">
      <p className="chart-tooltip__title">{item.option_text}</p>
      <p className="chart-tooltip__value">
        <strong>{item.votes}</strong> {item.votes === 1 ? 'vote' : 'votes'} ({item.percentage}%)
      </p>
    </div>
  );
}

function truncateLabel(text, maxLen = 22) {
  if (!text) return '';
  return text.length > maxLen ? `${text.slice(0, maxLen - 1)}…` : text;
}

export default function PollResultsCharts({ poll }) {
  if (!poll) return null;

  const options = poll.options || [];
  const totalVotes = poll.total_votes || 0;
  const winners = options.filter((opt) => opt.is_winner);

  let leadingLabel = 'No votes yet';
  if (totalVotes > 0) {
    if (winners.length === 1) {
      leadingLabel = winners[0].option_text;
    } else if (winners.length > 1) {
      leadingLabel = `Tied (${winners.length} options)`;
    }
  }

  const statusLabel =
    poll.status === 'active' ? 'Active' : poll.is_expired ? 'Expired' : 'Closed';

  const chartData = options.map((opt, idx) => ({
    ...opt,
    shortName: truncateLabel(opt.option_text),
    fill: OPTION_COLORS[idx % OPTION_COLORS.length],
  }));

  const nonZeroOptions = chartData.filter((opt) => opt.votes > 0);

  return (
    <section className="analytics-section" aria-label="Poll Results Analytics">
      <div className="analytics-section__header">
        <div>
          <h2 className="analytics-section__title">Poll Results Analytics</h2>
          <p className="text-muted text-sm">
            Real-time visual breakdown calculated from recorded database ballots
          </p>
        </div>
      </div>

      {/* C. Results Summary Cards */}
      <div className="stats-grid poll-summary-grid">
        <article className="stat-card stat-card--indigo">
          <div className="stat-card__header">
            <span className="stat-card__label">Total Votes</span>
            <div className="stat-card__icon">
              <Vote size={20} />
            </div>
          </div>
          <div className="stat-card__value">{totalVotes}</div>
          <p className="stat-card__helper">Recorded ballots</p>
        </article>

        <article className="stat-card stat-card--violet">
          <div className="stat-card__header">
            <span className="stat-card__label">Leading Option</span>
            <div className="stat-card__icon">
              <Trophy size={20} />
            </div>
          </div>
          <div className="stat-card__value stat-card__value--text" title={leadingLabel}>
            {leadingLabel}
          </div>
          <p className="stat-card__helper">
            {totalVotes > 0 && winners[0]
              ? `${winners[0].votes} votes (${winners[0].percentage}%)`
              : 'Awaiting first vote'}
          </p>
        </article>

        <article className="stat-card stat-card--blue">
          <div className="stat-card__header">
            <span className="stat-card__label">Answer Options</span>
            <div className="stat-card__icon">
              <ListChecks size={20} />
            </div>
          </div>
          <div className="stat-card__value">{options.length}</div>
          <p className="stat-card__helper">Available choices</p>
        </article>

        <article className="stat-card stat-card--emerald">
          <div className="stat-card__header">
            <span className="stat-card__label">Poll Status</span>
            <div className="stat-card__icon">
              <Activity size={20} />
            </div>
          </div>
          <div className="stat-card__value stat-card__value--text">{statusLabel}</div>
          <p className="stat-card__helper">
            {poll.status === 'active' ? 'Open for voting' : 'Voting finalized'}
          </p>
        </article>
      </div>

      {/* A & B. Two-Column Charts Grid */}
      <div className="analytics-grid">
        <article className="card chart-card">
          <div className="chart-card__header">
            <div>
              <h3 className="section-heading">Vote Count by Option</h3>
              <p className="text-muted text-sm">Horizontal comparison across all answer choices</p>
            </div>
            <div className="chart-card__icon">
              <BarChart3 size={18} />
            </div>
          </div>

          {totalVotes === 0 ? (
            <EmptyState
              icon={BarChart3}
              title="No vote data to chart yet"
              description="Cast the first vote above to render the horizontal bar chart."
            />
          ) : (
            <div className="chart-container-wrap">
              <ResponsiveContainer width="100%" height={Math.max(240, options.length * 52)}>
                <BarChart
                  data={chartData}
                  layout="vertical"
                  margin={{ top: 8, right: 24, left: 10, bottom: 8 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                  <XAxis
                    type="number"
                    allowDecimals={false}
                    tick={{ fill: '#475569', fontSize: 12 }}
                    axisLine={{ stroke: '#cbd5e1' }}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="shortName"
                    width={130}
                    tick={{ fill: '#1e293b', fontSize: 12, fontWeight: 600 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(99, 102, 241, 0.06)' }}
                    content={<PollOptionTooltip />}
                  />
                  <Bar
                    dataKey="votes"
                    name="Votes"
                    radius={[0, 8, 8, 0]}
                    barSize={26}
                    animationDuration={650}
                  >
                    {chartData.map((entry) => (
                      <Cell key={entry.id} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </article>

        <article className="card chart-card">
          <div className="chart-card__header">
            <div>
              <h3 className="section-heading">Percentage Share (Doughnut)</h3>
              <p className="text-muted text-sm">Proportional vote share across answer choices</p>
            </div>
            <div className="chart-card__icon">
              <PieIcon size={18} />
            </div>
          </div>

          {totalVotes === 0 || nonZeroOptions.length === 0 ? (
            <EmptyState
              icon={PieIcon}
              title="No percentage breakdown yet"
              description="Vote shares will appear here as soon as votes are recorded."
            />
          ) : (
            <div className="chart-container-wrap">
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={nonZeroOptions}
                    dataKey="votes"
                    nameKey="option_text"
                    cx="50%"
                    cy="48%"
                    innerRadius={56}
                    outerRadius={88}
                    paddingAngle={3}
                    animationDuration={650}
                    label={({ percentage }) => `${percentage}%`}
                  >
                    {nonZeroOptions.map((entry) => (
                      <Cell
                        key={entry.id}
                        fill={entry.fill}
                        stroke="#ffffff"
                        strokeWidth={2}
                      />
                    ))}
                  </Pie>
                  <Tooltip content={<PollOptionTooltip />} />
                  <Legend
                    verticalAlign="bottom"
                    iconType="circle"
                    formatter={(value) => {
                      const match = options.find((o) => o.option_text === value);
                      return match
                        ? `${truncateLabel(value, 24)} (${match.percentage}%)`
                        : value;
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </article>
      </div>
    </section>
  );
}

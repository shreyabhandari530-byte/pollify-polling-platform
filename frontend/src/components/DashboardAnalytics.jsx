import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, PieChart as PieIcon, TrendingUp, Vote } from 'lucide-react';
import EmptyState from './EmptyState';

const CHART_COLORS = [
  '#6366f1', // Indigo
  '#8b5cf6', // Purple
  '#3b82f6', // Blue
  '#06b6d4', // Cyan
  '#10b981', // Emerald
  '#f59e0b', // Amber
  '#ec4899', // Rose
  '#64748b', // Slate
];

function ChartTooltip({ active, payload, label, mode }) {
  if (!active || !payload || payload.length === 0) return null;
  const entry = payload[0];
  const item = entry.payload || {};

  return (
    <div className="chart-tooltip">
      <p className="chart-tooltip__title">
        {mode === 'weekly'
          ? item.day || label
          : mode === 'trend'
            ? `${item.label} (${item.date})`
            : item.category || entry.name || label}
      </p>
      {mode === 'pollCategory' && (
        <p className="chart-tooltip__value">
          <strong>{item.count}</strong> {item.count === 1 ? 'poll' : 'polls'} ({item.percentage}%)
        </p>
      )}
      {mode === 'voteCategory' && (
        <p className="chart-tooltip__value">
          <strong>{item.votes}</strong> {item.votes === 1 ? 'vote' : 'votes'} ({item.percentage}%)
        </p>
      )}
      {mode === 'weekly' && (
        <p className="chart-tooltip__value">
          <strong>{item.votes}</strong> {item.votes === 1 ? 'vote' : 'votes'} received
        </p>
      )}
      {mode === 'trend' && (
        <>
          <p className="chart-tooltip__value">
            <strong>{item.polls}</strong> {item.polls === 1 ? 'poll' : 'polls'} created
          </p>
          <p className="chart-tooltip__sub">
            Total to date: <strong>{item.cumulativePolls}</strong>
          </p>
        </>
      )}
    </div>
  );
}

export default function DashboardAnalytics({ analytics }) {
  const {
    totalPolls = 0,
    totalVotes = 0,
    pollCategoryDistribution = [],
    votingDistribution = [],
    weeklyVotingActivity = [],
    pollCreationTrends = [],
  } = analytics || {};

  const activeCategorySlices = pollCategoryDistribution.filter((item) => item.count > 0);

  return (
    <section className="analytics-section" aria-label="Dashboard Analytics">
      <div className="analytics-section__header">
        <div>
          <h2 className="analytics-section__title">Platform Analytics</h2>
          <p className="text-muted text-sm">
            Live SQLite distributions, weekly participation, and creation velocity
          </p>
        </div>
      </div>

      <div className="analytics-grid">
        {/* A. Poll Category Distribution – Doughnut Chart */}
        <article className="card chart-card">
          <div className="chart-card__header">
            <div>
              <h3 className="section-heading">Poll Category Distribution</h3>
              <p className="text-muted text-sm">Share and count of polls across categories</p>
            </div>
            <div className="chart-card__icon">
              <PieIcon size={18} />
            </div>
          </div>

          {totalPolls === 0 || activeCategorySlices.length === 0 ? (
            <EmptyState
              icon={PieIcon}
              title="No poll categories yet"
              description="Create a poll to visualize category distribution across the platform."
            />
          ) : (
            <div className="chart-card__body">
              <div className="chart-container-wrap">
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={activeCategorySlices}
                      dataKey="count"
                      nameKey="category"
                      cx="50%"
                      cy="50%"
                      innerRadius={56}
                      outerRadius={88}
                      paddingAngle={3}
                      animationDuration={650}
                    >
                      {activeCategorySlices.map((entry, idx) => (
                        <Cell
                          key={entry.category}
                          fill={CHART_COLORS[idx % CHART_COLORS.length]}
                          stroke="#ffffff"
                          strokeWidth={2}
                        />
                      ))}
                    </Pie>
                    <Tooltip content={<ChartTooltip mode="pollCategory" />} />
                    <Legend
                      verticalAlign="bottom"
                      iconType="circle"
                      formatter={(value) => {
                        const match = pollCategoryDistribution.find((c) => c.category === value);
                        return match
                          ? `${value} (${match.count} · ${match.percentage}%)`
                          : value;
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="category-pill-summary">
                {pollCategoryDistribution.map((item, idx) => (
                  <div key={item.category} className="category-stat-chip">
                    <span
                      className="category-stat-chip__dot"
                      style={{
                        backgroundColor:
                          item.count > 0
                            ? CHART_COLORS[
                                Math.max(
                                  0,
                                  activeCategorySlices.findIndex(
                                    (s) => s.category === item.category
                                  )
                                ) % CHART_COLORS.length
                              ]
                            : '#cbd5e1',
                      }}
                    />
                    <span className="category-stat-chip__name">{item.category}</span>
                    <span className="category-stat-chip__meta">
                      {item.count} ({item.percentage}%)
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </article>

        {/* B. Voting Distribution – Pie Chart */}
        <article className="card chart-card">
          <div className="chart-card__header">
            <div>
              <h3 className="section-heading">Voting Distribution</h3>
              <p className="text-muted text-sm">Votes received across poll categories</p>
            </div>
            <div className="chart-card__icon">
              <Vote size={18} />
            </div>
          </div>

          {totalVotes === 0 || votingDistribution.length === 0 ? (
            <EmptyState
              icon={Vote}
              title="No votes recorded yet"
              description="Submitted ballots will appear here broken down by category."
            />
          ) : (
            <div className="chart-card__body">
              <div className="chart-container-wrap">
                <ResponsiveContainer width="100%" height={290}>
                  <PieChart>
                    <Pie
                      data={votingDistribution}
                      dataKey="votes"
                      nameKey="category"
                      cx="50%"
                      cy="48%"
                      outerRadius={92}
                      paddingAngle={2}
                      animationDuration={650}
                      label={({ percentage }) => `${percentage}%`}
                    >
                      {votingDistribution.map((entry, idx) => (
                        <Cell
                          key={entry.category}
                          fill={CHART_COLORS[idx % CHART_COLORS.length]}
                          stroke="#ffffff"
                          strokeWidth={2}
                        />
                      ))}
                    </Pie>
                    <Tooltip content={<ChartTooltip mode="voteCategory" />} />
                    <Legend
                      verticalAlign="bottom"
                      iconType="circle"
                      formatter={(value) => {
                        const match = votingDistribution.find((v) => v.category === value);
                        return match ? `${value} (${match.votes} · ${match.percentage}%)` : value;
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </article>

        {/* C. Weekly Voting Activity – Bar Chart */}
        <article className="card chart-card">
          <div className="chart-card__header">
            <div>
              <h3 className="section-heading">Weekly Voting Activity</h3>
              <p className="text-muted text-sm">Votes received from Monday through Sunday</p>
            </div>
            <div className="chart-card__icon">
              <BarChart3 size={18} />
            </div>
          </div>

          {totalVotes === 0 || weeklyVotingActivity.length === 0 ? (
            <EmptyState
              icon={BarChart3}
              title="No weekly voting activity"
              description="Once voters participate, daily activity from Monday to Sunday will render here."
            />
          ) : (
            <div className="chart-card__body">
              <div className="chart-container-wrap">
                <ResponsiveContainer width="100%" height={270}>
                  <BarChart
                    data={weeklyVotingActivity}
                    margin={{ top: 12, right: 12, left: -12, bottom: 4 }}
                  >
                    <defs>
                      <linearGradient id="weeklyVotesGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#6366f1" stopOpacity={1} />
                        <stop offset="60%" stopColor="#4f46e5" stopOpacity={0.95} />
                        <stop offset="100%" stopColor="#3b82f6" stopOpacity={0.85} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis
                      dataKey="shortDay"
                      tick={{ fill: '#334155', fontSize: 12, fontWeight: 600 }}
                      axisLine={{ stroke: '#cbd5e1' }}
                      tickLine={false}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: '#475569', fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      cursor={{ fill: 'rgba(99, 102, 241, 0.07)' }}
                      content={<ChartTooltip mode="weekly" />}
                    />
                    <Bar
                      dataKey="votes"
                      name="Votes"
                      fill="url(#weeklyVotesGrad)"
                      radius={[8, 8, 0, 0]}
                      maxBarSize={44}
                      animationDuration={650}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </article>

        {/* D. Poll Creation Trends – Line Chart */}
        <article className="card chart-card">
          <div className="chart-card__header">
            <div>
              <h3 className="section-heading">Poll Creation Trends</h3>
              <p className="text-muted text-sm">Number of polls published over time</p>
            </div>
            <div className="chart-card__icon">
              <TrendingUp size={18} />
            </div>
          </div>

          {totalPolls === 0 || pollCreationTrends.length === 0 ? (
            <EmptyState
              icon={TrendingUp}
              title="No creation trends yet"
              description="Publish polls to track daily creation trends from the database."
            />
          ) : (
            <div className="chart-card__body">
              <div className="chart-container-wrap">
                <ResponsiveContainer width="100%" height={270}>
                  <LineChart
                    data={pollCreationTrends}
                    margin={{ top: 12, right: 16, left: -12, bottom: 4 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis
                      dataKey="label"
                      tick={{ fill: '#334155', fontSize: 12, fontWeight: 600 }}
                      axisLine={{ stroke: '#cbd5e1' }}
                      tickLine={false}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: '#475569', fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip content={<ChartTooltip mode="trend" />} />
                    <Legend verticalAlign="top" height={28} />
                    <Line
                      type="monotone"
                      dataKey="polls"
                      name="Polls Created"
                      stroke="#6366f1"
                      strokeWidth={3}
                      dot={{ r: 4.5, fill: '#4f46e5', strokeWidth: 2, stroke: '#ffffff' }}
                      activeDot={{ r: 7, fill: '#8b5cf6', stroke: '#ffffff', strokeWidth: 2 }}
                      animationDuration={700}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </article>
      </div>
    </section>
  );
}

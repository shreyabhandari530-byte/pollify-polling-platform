import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Clock,
  Compass,
  Menu,
  PlusCircle,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Vote,
  X,
  Zap,
} from 'lucide-react';

const FEATURES = [
  {
    icon: Zap,
    title: 'Real-Time Live Results',
    description:
      'Watch percentages and vote counts update automatically with animated progress bars and leading-option indicators.',
  },
  {
    icon: ShieldCheck,
    title: 'Duplicate Vote Protection',
    description:
      'Persistent browser voter identities paired with SQLite unique constraints ensure one fair vote per participant.',
  },
  {
    icon: Clock,
    title: 'Smart Poll Scheduling',
    description:
      'Set optional expiration timestamps or close and reopen polls anytime directly from your management workspace.',
  },
  {
    icon: BarChart3,
    title: 'Insightful Analytics',
    description:
      'Track total polls, participation volume, category breakdowns, and live voting activity from one clean dashboard.',
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Design Your Poll',
    description:
      'Write a clear question, pick a category, add custom answer choices, and optionally set an expiration date.',
  },
  {
    step: '02',
    title: 'Collect Verified Votes',
    description:
      'Share your poll link so participants can submit their choice with confirmation and database-enforced fairness.',
  },
  {
    step: '03',
    title: 'Analyze Live Outcomes',
    description:
      'Monitor dynamic percentage bars, winning options, and real-time community consensus synced from SQLite.',
  },
];

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="landing-page">
      <header className="landing-nav">
        <div className="landing-container landing-nav__inner">
          <Link to="/" className="brand-logo">
            <div className="brand-logo__icon">
              <Vote size={20} />
            </div>
            <div>
              <span className="brand-logo__name">Pollify</span>
              <span className="brand-logo__tag">Live Surveys</span>
            </div>
          </Link>

          <nav className="landing-nav__links" aria-label="Landing navigation">
            <a href="#features" className="landing-nav__link">
              Features
            </a>
            <a href="#how-it-works" className="landing-nav__link">
              How It Works
            </a>
            <Link to="/explore" className="landing-nav__link">
              Explore Polls
            </Link>
            <Link to="/dashboard" className="landing-nav__link">
              Dashboard
            </Link>
          </nav>

          <div className="landing-nav__actions">
            <Link to="/dashboard" className="btn btn--ghost btn--sm">
              Dashboard
            </Link>
            <Link to="/create" className="btn btn--primary btn--sm">
              <PlusCircle size={16} />
              Create Poll
            </Link>
          </div>

          <button
            type="button"
            className="icon-btn landing-nav__mobile-btn"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="landing-mobile-menu">
            <a href="#features" onClick={() => setMobileMenuOpen(false)}>
              Features
            </a>
            <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)}>
              How It Works
            </a>
            <Link to="/explore" onClick={() => setMobileMenuOpen(false)}>
              Explore Polls
            </Link>
            <Link to="/dashboard" onClick={() => setMobileMenuOpen(false)}>
              Dashboard
            </Link>
            <Link to="/my-polls" onClick={() => setMobileMenuOpen(false)}>
              My Polls
            </Link>
            <Link
              to="/create"
              className="btn btn--primary btn--full"
              onClick={() => setMobileMenuOpen(false)}
            >
              Create Poll
            </Link>
          </div>
        )}
      </header>

      <main>
        <section className="hero-section">
          <div className="landing-container hero-grid">
            <div className="hero-content">
              <div className="hero-pill">
                <Sparkles size={14} />
                <span>Real-Time Polling &amp; Survey Platform</span>
              </div>

              <h1 className="hero-title">Your Voice. Your Vote. Your Results.</h1>

              <p className="hero-subtitle">
                Create interactive polls in seconds, prevent duplicate voting with database-backed
                integrity, and watch live percentage results unfold in real time.
              </p>

              <div className="hero-actions">
                <Link to="/create" className="btn btn--primary btn--lg">
                  <PlusCircle size={19} />
                  Create Poll
                </Link>
                <Link to="/explore" className="btn btn--secondary btn--lg">
                  <Compass size={19} />
                  Explore Polls
                </Link>
              </div>

              <div className="hero-highlights">
                <div className="hero-highlight">
                  <CheckCircle2 size={16} />
                  <span>Instant SQLite Persistence</span>
                </div>
                <div className="hero-highlight">
                  <CheckCircle2 size={16} />
                  <span>One-Vote-Per-Poll Guarantee</span>
                </div>
                <div className="hero-highlight">
                  <CheckCircle2 size={16} />
                  <span>Live Auto-Refreshing Results</span>
                </div>
              </div>
            </div>

            <div className="hero-visual" aria-hidden="true">
              <div className="hero-preview-card">
                <div className="hero-preview-card__top">
                  <span className="badge badge--category">Technology</span>
                  <span className="badge badge--active">
                    <span className="status-dot" />
                    Live Preview
                  </span>
                </div>
                <h3 className="hero-preview-card__title">
                  Which frontend architecture do you prefer for modern SaaS apps?
                </h3>
                <div className="hero-preview-bars">
                  <div className="preview-bar-row">
                    <div className="preview-bar-row__meta">
                      <span>React + Vite</span>
                      <strong>58.4%</strong>
                    </div>
                    <div className="result-bar-track">
                      <div
                        className="result-bar-fill"
                        style={{
                          width: '58.4%',
                          background: 'linear-gradient(90deg, #6366f1, #8b5cf6)',
                        }}
                      />
                    </div>
                  </div>

                  <div className="preview-bar-row">
                    <div className="preview-bar-row__meta">
                      <span>Next.js App Router</span>
                      <strong>29.1%</strong>
                    </div>
                    <div className="result-bar-track">
                      <div
                        className="result-bar-fill"
                        style={{
                          width: '29.1%',
                          background: 'linear-gradient(90deg, #3b82f6, #06b6d4)',
                        }}
                      />
                    </div>
                  </div>

                  <div className="preview-bar-row">
                    <div className="preview-bar-row__meta">
                      <span>Vue / SvelteKit</span>
                      <strong>12.5%</strong>
                    </div>
                    <div className="result-bar-track">
                      <div
                        className="result-bar-fill"
                        style={{
                          width: '12.5%',
                          background: 'linear-gradient(90deg, #10b981, #14b8a6)',
                        }}
                      />
                    </div>
                  </div>
                </div>
                <div className="hero-preview-card__footer">
                  <span className="preview-metric">
                    <TrendingUp size={15} /> Real-time consensus tracking
                  </span>
                  <Link to="/explore" className="preview-link">
                    Try Live <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="landing-section">
          <div className="landing-container">
            <div className="section-intro">
              <span className="section-eyebrow">Platform Capabilities</span>
              <h2 className="section-title">Everything you need for trustworthy live polls</h2>
              <p className="section-subtitle">
                Built with a dedicated Express REST API, SQLite transactions, and a responsive
                React interface.
              </p>
            </div>

            <div className="features-grid">
              {FEATURES.map((feat) => {
                const Icon = feat.icon;
                return (
                  <article key={feat.title} className="feature-card">
                    <div className="feature-card__icon">
                      <Icon size={22} />
                    </div>
                    <h3 className="feature-card__title">{feat.title}</h3>
                    <p className="feature-card__description">{feat.description}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section id="how-it-works" className="landing-section landing-section--alt">
          <div className="landing-container">
            <div className="section-intro">
              <span className="section-eyebrow">Simple Workflow</span>
              <h2 className="section-title">How Pollify Works</h2>
              <p className="section-subtitle">
                From drafting your question to inspecting live breakdowns in three quick steps.
              </p>
            </div>

            <div className="steps-grid">
              {STEPS.map((item) => (
                <div key={item.step} className="step-card">
                  <span className="step-card__number">{item.step}</span>
                  <h3 className="step-card__title">{item.title}</h3>
                  <p className="step-card__description">{item.description}</p>
                </div>
              ))}
            </div>

            <div className="cta-banner">
              <div>
                <h3>Ready to gather real-time feedback?</h3>
                <p>Launch your first poll or explore active community surveys right now.</p>
              </div>
              <div className="cta-banner__actions">
                <Link to="/create" className="btn btn--white">
                  Create a Poll
                  <ArrowRight size={16} />
                </Link>
                <Link to="/dashboard" className="btn btn--outline-white">
                  Open Dashboard
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="landing-container landing-footer__inner">
          <div className="landing-footer__brand">
            <Link to="/" className="brand-logo">
              <div className="brand-logo__icon">
                <Vote size={18} />
              </div>
              <span className="brand-logo__name">Pollify</span>
            </Link>
            <p className="text-muted text-sm">
              Real-Time Polling &amp; Survey Platform powered by React, Express, and SQLite.
            </p>
          </div>

          <div className="landing-footer__links">
            <Link to="/dashboard">Dashboard</Link>
            <Link to="/explore">Explore Polls</Link>
            <Link to="/create">Create Poll</Link>
            <Link to="/my-polls">My Polls</Link>
          </div>

          <p className="landing-footer__copy">
            &copy; {new Date().getFullYear()} Pollify. Built for transparent real-time decisions.
          </p>
        </div>
      </footer>
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './HomePage.css';

const STARS = Array.from({ length: 60 }, (_, i) => ({
  id: i,
  size: Math.random() * 2.5 + 0.5,
  top: Math.random() * 100,
  left: Math.random() * 100,
  delay: Math.random() * 6,
  dur: Math.random() * 4 + 2,
  opacity: Math.random() * 0.6 + 0.2,
}));

const ZODIAC_SIGNS = ['♈','♉','♊','♋','♌','♍','♎','♏','♐','♑','♒','♓'];

const FEATURES = [
  {
    icon: '🌟',
    title: 'Cosmic Insights',
    desc: 'Deep astrological analysis powered by ancient Vedic traditions blended with modern data science.',
  },
  {
    icon: '📊',
    title: 'Career Analytics',
    desc: 'Visual dashboards that map planetary influences on career trajectories and business cycles.',
  },
  {
    icon: '🗺️',
    title: 'Geo-Astrology Map',
    desc: 'Interactive planetary maps showing power zones and favorable locations around the globe.',
  },
  {
    icon: '💼',
    title: 'Business Timing',
    desc: 'Identify auspicious muhurtas for launches, investments, and major business decisions.',
  },
  {
    icon: '🔮',
    title: 'Predictive Charts',
    desc: 'Bar charts and trend lines overlaying dasha periods on real-world financial data.',
  },
  {
    icon: '☽',
    title: 'Lunar Cycles',
    desc: 'Track moon phases and their effect on markets, productivity, and team dynamics.',
  },
];

const TESTIMONIALS = [
  {
    name: 'Arjun Mehta',
    role: 'Entrepreneur, Mumbai',
    avatar: 'A',
    text: 'Jotish gave me the confidence to launch my startup during Jupiter\'s transit. Revenue tripled in 6 months.',
  },
  {
    name: 'Priya Sharma',
    role: 'Investment Analyst, Delhi',
    avatar: 'P',
    text: 'The geo-astrology map helped me identify the best city for our new office. The team cohesion has been amazing.',
  },
  {
    name: 'Rahul Verma',
    role: 'HR Director, Bangalore',
    avatar: 'R',
    text: 'Using Jotish for employee scheduling aligned with planetary cycles improved productivity by 40%.',
  },
];

const STATS = [
  { value: '50K+', label: 'Professionals' },
  { value: '98%', label: 'Accuracy Rate' },
  { value: '120+', label: 'Countries' },
  { value: '15Yr', label: 'Data Span' },
];

function useInView(ref) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setVisible(true); },
      { threshold: 0.15 }
    );
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, [ref]);
  return visible;
}

export default function HomePage() {
  const navigate = useNavigate();
  const featRef = useRef(null);
  const statsRef = useRef(null);
  const testRef = useRef(null);
  const featVisible = useInView(featRef);
  const statsVisible = useInView(statsRef);
  const testVisible = useInView(testRef);
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  // auto-advance testimonial
  useEffect(() => {
    const t = setInterval(() => setActiveTestimonial(p => (p + 1) % TESTIMONIALS.length), 4000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="home-root">
      {/* ── STARS BACKGROUND ── */}
      <div className="home-stars">
        {STARS.map(s => (
          <span
            key={s.id}
            className="home-star"
            style={{
              width: s.size + 'px',
              height: s.size + 'px',
              top: s.top + '%',
              left: s.left + '%',
              opacity: s.opacity,
              animationDelay: s.delay + 's',
              animationDuration: s.dur + 's',
            }}
          />
        ))}
      </div>

      {/* ── NAVBAR ── */}
      <header className="home-header">
        <div className="home-nav">
          <div className="home-logo">
            <div className="home-logo-icon">☿</div>
            <span>Joti<em>sh</em></span>
          </div>
          <nav className="home-nav-links">
            <a href="#features">Features</a>
            <a href="#about">About</a>
            <a href="#testimonials">Testimonials</a>
          </nav>
          <div className="home-nav-actions">
            <button className="btn-outline" onClick={() => navigate('/signin')}>Sign In</button>
            <button className="btn-gold" onClick={() => navigate('/signup')}>Get Started</button>
          </div>
        </div>
      </header>

      {/* ── HERO ── */}
      <section className="hero-section">
        <div className="hero-content">
          <div className="hero-badge">✦ Vedic Astrology · Business Intelligence</div>
          <h1 className="hero-title">
            Decode the<br />
            <span className="hero-title-gold">Cosmic Blueprint</span><br />
            of Your Career
          </h1>
          <p className="hero-subtitle">
            Merge ancient Jyotish wisdom with modern analytics.<br />
            Make decisions guided by the stars and confirmed by data.
          </p>
          <div className="hero-cta-group">
            <button className="btn-hero-primary" onClick={() => navigate('/signup')}>
              ✦ Begin Your Journey
            </button>
            <button className="btn-hero-secondary" onClick={() => navigate('/signin')}>
              Sign In
            </button>
          </div>
          <p className="hero-note">No credit card required · Free forever plan available</p>
        </div>

        {/* floating zodiac wheel */}
        <div className="hero-visual">
          <div className="hero-orbit hero-orbit-outer" />
          <div className="hero-orbit hero-orbit-mid" />
          <div className="hero-zodiac-ring">
            {ZODIAC_SIGNS.map((sign, i) => {
              const angle = (i / 12) * 360 - 90;
              const rad = (angle * Math.PI) / 180;
              const r = 160;
              const x = 50 + (r / 200) * 50 * Math.cos(rad);
              const y = 50 + (r / 200) * 50 * Math.sin(rad);
              return (
                <span
                  key={sign}
                  className="hero-zodiac-sign"
                  style={{ left: x + '%', top: y + '%', animationDelay: (i * 0.15) + 's' }}
                >
                  {sign}
                </span>
              );
            })}
            <div className="hero-zodiac-center">
              <div className="hero-zodiac-moon">☽</div>
              <div className="hero-zodiac-label">Jyotish</div>
            </div>
          </div>
        </div>
      </section>

      {/* ── STATS STRIP ── */}
      <section className="stats-strip" ref={statsRef}>
        {STATS.map((s, i) => (
          <div
            key={s.label}
            className={`stat-item ${statsVisible ? 'stat-in' : ''}`}
            style={{ animationDelay: (i * 0.1) + 's' }}
          >
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </section>

      {/* ── FEATURES ── */}
      <section className="features-section" id="features" ref={featRef}>
        <div className="section-header">
          <p className="section-eyebrow">✦ What We Offer</p>
          <h2 className="section-title">Everything You Need to<br /><span>Navigate the Cosmos</span></h2>
          <p className="section-subtitle">Six powerful tools that turn planetary positions into professional decisions.</p>
        </div>
        <div className="features-grid">
          {FEATURES.map((f, i) => (
            <div
              key={f.title}
              className={`feature-card ${featVisible ? 'card-in' : ''}`}
              style={{ animationDelay: (i * 0.09) + 's' }}
            >
              <div className="feature-icon">{f.icon}</div>
              <h3 className="feature-title">{f.title}</h3>
              <p className="feature-desc">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── ABOUT / SPLIT ── */}
      <section className="about-section" id="about">
        <div className="about-visual">
          <div className="about-glow" />
          <div className="about-card-stack">
            <div className="about-mini-card">
              <div className="amc-icon">📈</div>
              <div>
                <div className="amc-title">Jupiter Transit</div>
                <div className="amc-sub">Bullish cycle until Dec 2026</div>
              </div>
            </div>
            <div className="about-mini-card amc-offset">
              <div className="amc-icon">🏙️</div>
              <div>
                <div className="amc-title">Power Location</div>
                <div className="amc-sub">Mumbai — Venus ascendant zone</div>
              </div>
            </div>
            <div className="about-mini-card">
              <div className="amc-icon">🌙</div>
              <div>
                <div className="amc-title">Moon Phase</div>
                <div className="amc-sub">Waxing Crescent — new beginnings</div>
              </div>
            </div>
          </div>
        </div>
        <div className="about-content">
          <p className="section-eyebrow">✦ About Jotish</p>
          <h2 className="section-title">Ancient Wisdom,<br /><span>Modern Dashboard</span></h2>
          <p className="about-text">
            Jotish bridges 5,000 years of Vedic astrological knowledge with contemporary data
            visualisation. Our platform is trusted by entrepreneurs, HR leaders, and investment
            analysts who understand that timing — cosmic timing — is everything.
          </p>
          <ul className="about-list">
            <li>✦ Personalised career muhurta calendar</li>
            <li>✦ Dasha period analysis mapped to career events</li>
            <li>✦ Team compatibility via composite charts</li>
            <li>✦ Global astro-cartography for business relocation</li>
          </ul>
          <button className="btn-gold" onClick={() => navigate('/signup')}>Start Free Today</button>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section className="testimonials-section" id="testimonials" ref={testRef}>
        <div className="section-header">
          <p className="section-eyebrow">✦ Success Stories</p>
          <h2 className="section-title">Trusted by <span>Thousands</span></h2>
        </div>
        <div className="testimonial-carousel">
          {TESTIMONIALS.map((t, i) => (
            <div
              key={t.name}
              className={`testimonial-card ${i === activeTestimonial ? 'tc-active' : 'tc-inactive'} ${testVisible ? 'tc-in' : ''}`}
            >
              <p className="tc-text">"{t.text}"</p>
              <div className="tc-author">
                <div className="tc-avatar">{t.avatar}</div>
                <div>
                  <div className="tc-name">{t.name}</div>
                  <div className="tc-role">{t.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="tc-dots">
          {TESTIMONIALS.map((_, i) => (
            <button
              key={i}
              className={`tc-dot ${i === activeTestimonial ? 'tc-dot-active' : ''}`}
              onClick={() => setActiveTestimonial(i)}
            />
          ))}
        </div>
      </section>

      {/* ── CTA BANNER ── */}
      <section className="cta-section">
        <div className="cta-glow" />
        <h2 className="cta-title">Ready to Align with the Stars?</h2>
        <p className="cta-sub">Join 50,000+ professionals making data-driven cosmic decisions.</p>
        <div className="cta-buttons">
          <button className="btn-hero-primary" onClick={() => navigate('/signup')}>
            ✦ Create Free Account
          </button>
          <button className="btn-hero-secondary" onClick={() => navigate('/signin')}>
            Sign In
          </button>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="home-footer">
        <div className="footer-brand">
          <div className="home-logo-icon" style={{ fontSize: '1.2rem' }}>☿</div>
          <span>Jotish</span>
        </div>
        <p className="footer-copy">© 2026 Jotish. All rights reserved. · Vedic Astrology for Modern Minds.</p>
      </footer>
    </div>
  );
}

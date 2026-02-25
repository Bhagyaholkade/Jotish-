import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import axios from 'axios';
import './AuthPage.css';

const COLUMNS = ['name', 'position', 'city', 'age', 'start_date', 'salary'];

function parseApiData(raw) {
  try {
    const rows = raw?.TABLE_DATA?.data || raw?.data || [];
    if (!Array.isArray(rows)) return [];
    return rows.map(row => {
      if (Array.isArray(row)) {
        const obj = {};
        COLUMNS.forEach((col, i) => { obj[col] = row[i] ?? ''; });
        return obj;
      }
      return row;
    });
  } catch {
    return [];
  }
}

const STARS = Array.from({ length: 30 }, (_, i) => ({
  id: i,
  size: Math.random() * 2.5 + 0.5,
  top: Math.random() * 100,
  left: Math.random() * 100,
  delay: Math.random() * 5,
  dur: Math.random() * 4 + 2,
}));

const ZODIAC_SIGNS = ['♈','♉','♊','♋','♌','♍','♎','♏','♐','♑','♒','♓'];

export default function SignInPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw]     = useState(false);
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);
  const { signIn, setTableData } = useApp();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!username.trim() || !password) { setError('Please fill in all fields.'); return; }

    // 1. Validate credentials locally
    const authError = signIn({ username: username.trim(), password });
    if (authError) { setError(authError); return; }

    // 2. Fetch real data from the API
    setLoading(true);
    try {
      const res = await axios.post(
        'https://backend.jotish.in/backend_dev/gettabledata.php',
        { username: 'test', password: '123456' },
        { headers: { 'Content-Type': 'application/json' }, timeout: 15000 }
      );
      const parsed = parseApiData(res.data);
      if (parsed.length === 0) {
        setError('Login succeeded but no data was returned from the server.');
        return;
      }
      setTableData(parsed);
      navigate('/list');
    } catch (err) {
      if (err.code === 'ERR_NETWORK' || err.message === 'Network Error') {
        setError('Network error — check your internet connection.');
      } else if (err.response) {
        setError(`Server error ${err.response.status}. Please try again.`);
      } else {
        setError('Failed to reach the server. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-bg">
      {STARS.map(s => (
        <span key={s.id} className="auth-star" style={{
          width: s.size + 'px', height: s.size + 'px',
          top: s.top + '%', left: s.left + '%',
          animationDelay: s.delay + 's', animationDuration: s.dur + 's',
        }} />
      ))}

      {/* Left Panel */}
      <div className="auth-left">
        <div className="auth-left-inner">
          <div className="auth-zodiac-ring">
            {ZODIAC_SIGNS.map((sign, i) => {
              const angle = (i / 12) * 360 - 90;
              const rad = (angle * Math.PI) / 180;
              const r = 145;
              const x = 50 + (r / 170) * 50 * Math.cos(rad);
              const y = 50 + (r / 170) * 50 * Math.sin(rad);
              return (
                <span key={sign} className="auth-zodiac-sign"
                  style={{ left: x + '%', top: y + '%', animationDelay: (i * 0.12) + 's' }}>
                  {sign}
                </span>
              );
            })}
            <div className="auth-zodiac-center">
              <div className="auth-zodiac-moon">☽</div>
              <div className="auth-zodiac-label">Jyotish</div>
            </div>
          </div>
          <div className="auth-left-tagline">
            <h2>Welcome<br />Back, Seeker</h2>
            <p>The cosmos remember you.<br />Sign in to resume your journey.</p>
          </div>
        </div>
      </div>

      {/* Right Panel */}
      <div className="auth-right">
        <div className="auth-card">
          <Link to="/" className="auth-logo">
            <div className="auth-logo-icon">☿</div>
            <span>Joti<em>sh</em></span>
          </Link>
          <h1 className="auth-title">Sign In</h1>
          <p className="auth-subtitle">Enter your credentials to access your cosmic dashboard</p>

          <form onSubmit={handleSubmit} className="auth-form" noValidate>
            <div className="auth-field">
              <label>Username</label>
              <div className="auth-input-wrap">
                <span className="auth-input-icon">👤</span>
                <input
                  type="text"
                  placeholder="Enter your username"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  autoFocus
                  autoComplete="username"
                  required
                />
              </div>
            </div>

            <div className="auth-field">
              <label>Password</label>
              <div className="auth-input-wrap">
                <span className="auth-input-icon">🔑</span>
                <input
                  type={showPw ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />
                <button type="button" className="auth-pw-toggle" onClick={() => setShowPw(p => !p)}>
                  {showPw ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            {error && <p className="auth-error">⚠ {error}</p>}

            <button type="submit" className="auth-btn-primary" disabled={loading}>
              {loading
                ? <><span className="auth-spinner" /><span>Connecting…</span></>
                : '✦ Sign In'}
            </button>
          </form>

          <div className="auth-divider"><span>demo credentials</span></div>
          <p className="auth-hint">testuser &nbsp;·&nbsp; Test123</p>

          <p className="auth-switch">
            Don't have an account? <Link to="/signup">Create one</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

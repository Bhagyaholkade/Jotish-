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

function getPasswordStrength(pw) {
  if (!pw) return { score: 0, label: '', color: 'transparent' };
  let score = 0;
  if (pw.length >= 6)  score++;
  if (pw.length >= 10) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  if (score <= 1) return { score: 20,  label: 'Weak',      color: '#e94560' };
  if (score <= 2) return { score: 45,  label: 'Fair',      color: '#f0a030' };
  if (score <= 3) return { score: 65,  label: 'Good',      color: '#d4af37' };
  if (score <= 4) return { score: 82,  label: 'Strong',    color: '#5ae67a' };
  return             { score: 100, label: 'Excellent', color: '#00e5ff' };
}

export default function SignUpPage() {
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername]       = useState('');
  const [email, setEmail]             = useState('');
  const [password, setPassword]       = useState('');
  const [confirm, setConfirm]         = useState('');
  const [showPw, setShowPw]           = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError]             = useState('');
  const [loading, setLoading]         = useState(false);
  const { signUp, setTableData }      = useApp();
  const navigate = useNavigate();

  const pwStrength = getPasswordStrength(password);

  const validate = () => {
    if (!displayName.trim()) return 'Please enter your full name.';
    if (!username.trim() || username.trim().length < 3) return 'Username must be at least 3 characters.';
    if (!/^[a-zA-Z0-9_]+$/.test(username.trim())) return 'Username may only contain letters, numbers, and underscores.';
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Please enter a valid email address.';
    if (password.length < 6) return 'Password must be at least 6 characters.';
    if (password !== confirm) return 'Passwords do not match.';
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const validationError = validate();
    if (validationError) { setError(validationError); return; }

    // 1. Register the user locally
    const authError = signUp({
      username: username.trim(),
      email: email.trim().toLowerCase(),
      password,
      displayName: displayName.trim(),
    });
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
        setError('Account created but no data was returned from the server.');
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
            <h2>Begin Your<br />Cosmic Journey</h2>
            <p>The stars have been waiting.<br />Create your account today.</p>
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
          <h1 className="auth-title">Create Account</h1>
          <p className="auth-subtitle">Join 50,000+ professionals using cosmic intelligence</p>

          <form onSubmit={handleSubmit} className="auth-form" noValidate>
            <div className="auth-field">
              <label>Full Name</label>
              <div className="auth-input-wrap">
                <span className="auth-input-icon">✨</span>
                <input
                  type="text"
                  placeholder="Your full name"
                  value={displayName}
                  onChange={e => setDisplayName(e.target.value)}
                  autoFocus
                  autoComplete="name"
                  required
                />
              </div>
            </div>

            <div className="auth-field">
              <label>Username</label>
              <div className="auth-input-wrap">
                <span className="auth-input-icon">👤</span>
                <input
                  type="text"
                  placeholder="Choose a username"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  autoComplete="username"
                  required
                />
              </div>
            </div>

            <div className="auth-field">
              <label>Email</label>
              <div className="auth-input-wrap">
                <span className="auth-input-icon">📧</span>
                <input
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  autoComplete="email"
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
                  placeholder="At least 6 characters"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                />
                <button type="button" className="auth-pw-toggle" onClick={() => setShowPw(p => !p)}>
                  {showPw ? '🙈' : '👁️'}
                </button>
              </div>
              {password && (
                <div className="pw-strength">
                  <div className="pw-strength-bar" style={{ width: pwStrength.score + '%', background: pwStrength.color }} />
                  <div className="pw-strength-label" style={{ color: pwStrength.color }}>{pwStrength.label}</div>
                </div>
              )}
            </div>

            <div className="auth-field">
              <label>Confirm Password</label>
              <div className="auth-input-wrap">
                <span className="auth-input-icon">🔒</span>
                <input
                  type={showConfirm ? 'text' : 'password'}
                  placeholder="Repeat your password"
                  value={confirm}
                  onChange={e => setConfirm(e.target.value)}
                  autoComplete="new-password"
                  required
                />
                <button type="button" className="auth-pw-toggle" onClick={() => setShowConfirm(p => !p)}>
                  {showConfirm ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            {error && <p className="auth-error">⚠ {error}</p>}

            <button type="submit" className="auth-btn-primary" disabled={loading}>
              {loading
                ? <><span className="auth-spinner" /><span>Creating account…</span></>
                : '✦ Create My Account'}
            </button>
          </form>

          <p className="auth-terms">
            By signing up you agree to our{' '}
            <a href="#terms">Terms of Service</a> and{' '}
            <a href="#privacy">Privacy Policy</a>.
          </p>

          <p className="auth-switch">
            Already have an account? <Link to="/signin">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import axios from 'axios';
import './LoginPage.css';

const STARS = Array.from({ length: 28 }, (_, i) => ({
  id: i,
  size: Math.random() * 3 + 1,
  top:  Math.random() * 100,
  left: Math.random() * 100,
  delay: Math.random() * 4,
  dur:   Math.random() * 3 + 2,
}));

const ZODIAC_SIGNS = ['♈','♉','♊','♋','♌','♍','♎','♏','♐','♑','♒','♓'];

// API response: TABLE_DATA.data is an array of arrays
// Each row: [Name, Position, Office, Age, Start Date, Salary]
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
      return row; // already an object
    });
  } catch {
    return [];
  }
}

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);
  const { login, setTableData } = useApp();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (username !== 'testuser' || password !== 'Test123') {
      setError('Invalid username or password.');
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post(
        'https://backend.jotish.in/backend_dev/gettabledata.php',
        { username: 'test', password: '123456' },
        {
          headers: { 'Content-Type': 'application/json' },
          timeout: 15000,
        }
      );

      const parsed = parseApiData(res.data);
      if (parsed.length === 0) {
        setError('Login succeeded but no data was returned. Please try again.');
        return;
      }

      setTableData(parsed);
      login();
      navigate('/list');
    } catch (err) {
      if (err.code === 'ERR_NETWORK' || err.message === 'Network Error') {
        setError('Network error — check your internet connection.');
      } else if (err.response) {
        setError(`Server error: ${err.response.status}. Please try again.`);
      } else {
        setError('Failed to connect. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-bg">

      {/* ── Left decorative panel ── */}
      <div className="login-left">
        {STARS.map(s => (
          <div key={s.id} className="star" style={{
            width: s.size + 'px', height: s.size + 'px',
            top: s.top + '%', left: s.left + '%',
            animation: `twinkle ${s.dur}s ${s.delay}s ease-in-out infinite`,
          }} />
        ))}

        <div className="zodiac-ring">
          {ZODIAC_SIGNS.map((sign, i) => {
            const angle = (i / 12) * 360 - 90;
            const rad   = (angle * Math.PI) / 180;
            const r     = 150;
            const x     = 50 + (r / 170) * 50 * Math.cos(rad);
            const y     = 50 + (r / 170) * 50 * Math.sin(rad);
            return (
              <span key={sign} style={{
                position: 'absolute',
                left: x + '%', top: y + '%',
                transform: 'translate(-50%,-50%)',
                color: 'rgba(212,175,55,0.5)',
                fontSize: '1.1rem',
                fontFamily: 'serif',
              }}>{sign}</span>
            );
          })}
          <div className="zodiac-center">
            <div className="zodiac-symbol">☽</div>
            <div className="zodiac-label">Jyotish</div>
          </div>
        </div>

        <div className="login-tagline">
          <h2>Career &amp; Business<br/>Astrology</h2>
          <p>Make the right decisions for<br/>growth and success.</p>
        </div>
      </div>

      {/* ── Right form panel ── */}
      <div className="login-right">
        <div className="login-card">
          <div className="login-brand">
            <div className="brand-icon">☿</div>
            <span className="brand-name">Joti<span>sh</span></span>
          </div>
          <p className="login-subtitle">Sign in to access your cosmic dashboard</p>

          <form onSubmit={handleSubmit} className="login-form">
            <div className="field-group">
              <label>Username</label>
              <div className="input-wrap">
                <span className="input-icon">👤</span>
                <input
                  type="text"
                  placeholder="Enter your username"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  required
                  autoFocus
                  autoComplete="username"
                />
              </div>
            </div>

            <div className="field-group">
              <label>Password</label>
              <div className="input-wrap">
                <span className="input-icon">🔑</span>
                <input
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                />
              </div>
            </div>

            {error && <p className="login-error">⚠ {error}</p>}

            <button type="submit" className="btn-primary" disabled={loading}>
              {loading
                ? <><span className="spinner" /><span style={{ marginLeft: '0.5rem' }}>Connecting…</span></>
                : '✦ Enter the Portal'}
            </button>
          </form>

          <div className="login-divider"><span>demo credentials</span></div>
          <p className="login-hint">testuser &nbsp;·&nbsp; Test123</p>
        </div>
      </div>

    </div>
  );
}

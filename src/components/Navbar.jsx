import { useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import './Navbar.css';

const NAV_ITEMS = [
  { label: '✦ Directory', path: '/list' },
  { label: '◈ Bar Chart', path: '/barchart' },
  { label: '⊕ Map View', path: '/map' },
];

export default function Navbar() {
  const { logout, currentUser } = useApp();
  const navigate   = useNavigate();
  const location   = useLocation();

  const displayName = currentUser?.displayName || currentUser?.username || 'User';
  const avatarChar  = displayName.charAt(0).toUpperCase();

  return (
    <nav className="navbar">
      <div className="nav-brand" onClick={() => navigate('/list')}>
        <div className="nav-brand-icon">☽</div>
        <span>Jotish</span>
      </div>

      <div className="nav-links">
        {NAV_ITEMS.map(item => (
          <button
            key={item.path}
            className={`nav-btn ${location.pathname === item.path ? 'active' : ''}`}
            onClick={() => navigate(item.path)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="nav-user">
        <div className="nav-avatar">{avatarChar}</div>
        <span>{displayName}</span>
      </div>

      <button className="nav-logout" onClick={() => { logout(); navigate('/'); }}>
        Sign Out
      </button>
    </nav>
  );
}

import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Header({
  title = 'College Elections',
  subtitle = 'Campus Voting Portal',
  backTo = null,
  backLabel = '← Back',
  showProfile = true,
}) {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="app-header">
      <div className="brand-group">
        {backTo ? (
          <Link to={backTo} className="btn btn-secondary btn-sm">
            {backLabel}
          </Link>
        ) : (
          <div className="brand-logo">CE</div>
        )}
        <div>
          <div className="brand-title">{title}</div>
          {subtitle && <div className="brand-subtitle">{subtitle}</div>}
        </div>
      </div>

      {isAuthenticated && (
        <div className="header-actions">
          {user?.role && <span className="badge badge-neutral">{user.role}</span>}
          {showProfile && (
            <Link to="/profile" className="btn btn-secondary btn-sm">
              Profile
            </Link>
          )}
          <button type="button" onClick={handleLogout} className="btn btn-danger btn-sm">
            Logout
          </button>
        </div>
      )}
    </header>
  );
}

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function SignInPage() {
  const { login, loading } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState('student');
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMsg('');

    if (!userId.trim() || !password) {
      setError('Please enter both your User ID and Password.');
      return;
    }

    const res = await login({ userId: userId.trim(), password, role });
    if (!res.ok) {
      setError(res.message);
      return;
    }

    navigate(res.user.role === 'admin' ? '/admin/dashboard' : '/student/dashboard');
  };

  return (
    <div className="page-container">
      <div className="card auth-card">
        <div className="auth-hero">
          <div className="auth-logo-lg">CE</div>
          <h1 className="auth-title">College Elections</h1>
          <p className="text-muted">Sign in to access your election portal</p>
        </div>

        <div className="role-switcher">
          <button
            type="button"
            onClick={() => setRole('student')}
            className={`role-tab ${role === 'student' ? 'active' : ''}`}
          >
            Student
          </button>
          <button
            type="button"
            onClick={() => setRole('admin')}
            className={`role-tab ${role === 'admin' ? 'active' : ''}`}
          >
            Admin
          </button>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}
        {infoMsg && <div className="alert alert-success">{infoMsg}</div>}

        <form onSubmit={handleSubmit} className="stack-md">
          <div className="form-group">
            <label className="form-label">User ID</label>
            <input
              type="text"
              className="form-input"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              placeholder={role === 'admin' ? 'e.g. a01' : 'e.g. s01'}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
            />
          </div>

          <div className="row-between">
            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              Remember me
            </label>

            <button
              type="button"
              className="link-btn"
              onClick={() =>
                setInfoMsg(
                  'Contact your election administrator or college IT desk to reset your password.'
                )
              }
            >
              Forgot Password?
            </button>
          </div>

          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In →'}
          </button>
        </form>
      </div>
    </div>
  );
}

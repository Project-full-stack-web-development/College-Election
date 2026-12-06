// The first screen. It has two modes:
//   1. Sign in  - ID and password
//   2. "First time here?" - a student the admin added sets their own password
// Props: onLogin(id, password, role), onRegister(id, name, password)
import { useState } from 'react';
import Icon from '../components/Icon.jsx';

export default function LoginScreen({ onLogin, onRegister }) {
  // useState remembers what the user typed. Each one gives [value, functionToChangeIt].
  const [role, setRole] = useState('student');
  const [id, setId] = useState('S1001');
  const [password, setPassword] = useState('password');
  const [remember, setRemember] = useState(true);
  const [firstTime, setFirstTime] = useState(false); // true = show the "set your password" form
  const [name, setName] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');

  function chooseRole(newRole) {
    setRole(newRole);
    setId(newRole === 'admin' ? 'admin01' : 'S1001'); // fill in a demo ID for convenience
  }

  function openFirstTime() {
    setFirstTime(true);
    setId('');
    setPassword('');
    setError('');
  }

  function backToSignIn() {
    setFirstTime(false);
    setId('S1001');
    setPassword('password');
    setError('');
  }

  function createPassword() {
    if (password !== confirm) {
      setError('The two passwords do not match');
      return;
    }
    setError('');
    onRegister(id, name, password);
  }

  return (
    <div className="view" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      <div className="logo">
        <Icon name="shield" />
      </div>
      <h1 style={{ marginTop: 20, fontSize: 32 }}>CampusVote</h1>

      {/* ---------- Mode 2: first time, set your password ---------- */}
      {firstTime ? (
        <>
          <p className="mut" style={{ margin: '6px 0 8px' }}>
            Your admin added you to the voters list. Enter your student ID and name, then choose your password.
          </p>

          <label>Student ID</label>
          <input value={id} onChange={(e) => setId(e.target.value)} />

          <label>Your name (as the admin entered it)</label>
          <input value={name} onChange={(e) => setName(e.target.value)} />

          <label>New password (at least 6 characters)</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />

          <label>Confirm password</label>
          <input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />

          {error && <p style={{ color: 'var(--bad)', fontSize: 13, marginTop: 10 }}>{error}</p>}

          <button className="btn" style={{ marginTop: 22 }} onClick={createPassword}>
            Create password and sign in
          </button>
          <button
            style={{ display: 'block', margin: '14px auto 0', color: 'var(--p)', fontWeight: 600, fontSize: 13 }}
            onClick={backToSignIn}
          >
            Back to sign in
          </button>
        </>
      ) : (
        /* ---------- Mode 1: sign in ---------- */
        <>
          <p className="mut" style={{ margin: '6px 0 24px' }}>
            Secure voting for your college. Your vote stays anonymous.
          </p>

          <div className="tabs">
            <button className={role === 'student' ? 'on' : ''} onClick={() => chooseRole('student')}>Student</button>
            <button className={role === 'admin' ? 'on' : ''} onClick={() => chooseRole('admin')}>Admin</button>
          </div>

          <label>{role === 'admin' ? 'Admin ID' : 'Student ID'}</label>
          <input value={id} onChange={(e) => setId(e.target.value)} />

          <label>Password</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />

          <div className="row sp" style={{ margin: '14px 0 20px', fontSize: 13 }}>
            <label className="row" style={{ margin: 0, gap: 8, color: 'var(--ink)' }}>
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                style={{ width: 18, height: 18, padding: 0 }}
              />
              Remember me
            </label>
            <a style={{ color: 'var(--p)', fontWeight: 600 }}>Forgot password?</a>
          </div>

          <button className="btn" onClick={() => onLogin(id, password, role)}>Sign in</button>

          {role === 'student' && (
            <button
              style={{ display: 'block', margin: '14px auto 0', color: 'var(--p)', fontWeight: 600, fontSize: 13 }}
              onClick={openFirstTime}
            >
              First time here? Set your password
            </button>
          )}

          <div className="card mt row" style={{ padding: 12, boxShadow: 'none', color: 'var(--mut)', fontSize: 12.5 }}>
            <span style={{ color: 'var(--ok)' }}><Icon name="shield" /></span>
            Your account confirms eligibility only. Your voting remains anonymous.
          </div>
        </>
      )}
    </div>
  );
}

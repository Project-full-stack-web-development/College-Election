import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [elections, setElections] = useState([]);

  useEffect(() => {
    refreshUser();
    const fetchElections = async () => {
      try {
        const { data } = await api.get('/elections');
        setElections(data.elections || []);
      } catch (err) {
        console.error(err);
      }
    };
    fetchElections();
  }, [refreshUser]);

  const votedCount = elections.filter((e) => e.hasVoted).length;
  const openCount = elections.filter((e) => e.status === 'open').length;

  const fields = [
    { label: 'Full Name', value: user?.name || '—' },
    { label: 'Birth Date', value: user?.birthDate || '—' },
    { label: 'Email Address', value: user?.email || '—' },
    { label: 'Registration / User ID', value: user?.regNumber || user?.userId || '—' },
    { label: 'Department / Area', value: user?.departmentOrArea || '—' },
  ];

  const initials = (user?.name || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="page-container">
      <div className="card stack-lg">
        <div className="text-center">
          <div className="profile-avatar">{initials}</div>
          <h1 className="dashboard-title">My Profile</h1>
          <p className="text-muted">{user?.role || 'Voter'} Account</p>
        </div>

        <div className="stack-sm">
          {fields.map((item) => (
            <div key={item.label} className="sub-panel">
              <div className="field-label">{item.label}</div>
              <div className="field-value">{item.value}</div>
            </div>
          ))}
        </div>

        <div className="stack-sm">
          <div className="subtle-panel row-between">
            <span className="form-label">Voter ID Status</span>
            <span className="badge badge-verified">
              {user?.voterIdStatus || 'Verified'}
            </span>
          </div>

          <div className="subtle-panel row-between">
            <span className="form-label">Election Status</span>
            <span className="badge badge-open">
              Voted in {votedCount} / {openCount} Open
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate(-1)}
          className="btn btn-dark btn-block"
        >
          ← Back
        </button>
      </div>
    </div>
  );
}

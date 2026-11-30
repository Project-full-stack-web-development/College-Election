import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import Header from '../components/Header';
import ElectionCard from '../components/ElectionCard';

export default function ActiveElectionsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [elections, setElections] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState('');
  const [error, setError] = useState('');

  const dashboardPath =
    user?.role === 'admin' ? '/admin/dashboard' : '/student/dashboard';

  useEffect(() => {
    const loadElections = async () => {
      setLoading(true);
      setError('');
      try {
        const query = filter === 'all' ? '' : `?status=${filter}`;
        const { data } = await api.get(`/elections${query}`);
        setElections(data.elections || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load elections');
      } finally {
        setLoading(false);
      }
    };
    loadElections();
  }, [filter]);

  const handleToggleStatus = async (election) => {
    const nextStatus = election.status === 'open' ? 'closed' : 'open';
    setTogglingId(String(election._id));
    setError('');

    try {
      const { data } = await api.patch(`/elections/${election._id}/status`, {
        status: nextStatus,
      });
      const updatedStatus = data.election?.status || nextStatus;

      setElections((prev) =>
        prev
          .map((item) =>
            item._id === election._id ? { ...item, status: updatedStatus } : item
          )
          .filter((item) => (filter === 'all' ? true : item.status === filter))
      );
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update election status');
    } finally {
      setTogglingId('');
    }
  };

  return (
    <div className="page-container">
      <Header
        title="Active Elections"
        subtitle="Browse & manage campus polls"
        backTo={dashboardPath}
        backLabel="← Dashboard"
      />

      <div className="pill-tabs">
        {[
          { key: 'all', label: 'All' },
          { key: 'open', label: 'Voting Open' },
          { key: 'closed', label: 'Voting Closed' },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={`pill-tab ${filter === tab.key ? 'active' : ''}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {loading ? (
        <div className="card">
          <p className="text-muted">Loading elections...</p>
        </div>
      ) : elections.length === 0 ? (
        <div className="card text-center stack-md">
          <p className="text-muted">No elections match this filter right now.</p>
          {user?.role === 'admin' && (
            <Link to="/admin/elections/new" className="btn btn-primary">
              + Create Election List
            </Link>
          )}
        </div>
      ) : (
        <div className="stack-md">
          {elections.map((election) => (
            <ElectionCard
              key={election._id}
              election={election}
              userRole={user?.role}
              onToggleStatus={handleToggleStatus}
              toggling={togglingId === String(election._id)}
            />
          ))}
        </div>
      )}

      <div className="stack-lg">
        <button
          type="button"
          onClick={() => navigate(dashboardPath)}
          className="btn btn-secondary btn-block"
        >
          ← Back to Dashboard
        </button>
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';

export default function VotersListPage() {
  const navigate = useNavigate();

  const [voters, setVoters] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    const loadVoters = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get('/users');
        setVoters(data.users || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load voters list');
      } finally {
        setLoading(false);
      }
    };
    loadVoters();
  }, []);

  const handleApproveVoter = async (voter) => {
    setActionId(String(voter._id));
    setError('');
    setSuccessMsg('');
    try {
      const { data } = await api.patch(`/users/${voter._id}/status`, {
        voterIdStatus: 'Verified',
      });
      const nextStatus = data.user?.voterIdStatus || 'Verified';

      setVoters((prev) =>
        prev.map((item) =>
          String(item._id) === String(voter._id)
            ? { ...item, voterIdStatus: nextStatus }
            : item
        )
      );
      setSuccessMsg(`Approved ${voter.name} (${voter.userId}) as Verified.`);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to approve student registration'
      );
    } finally {
      setActionId('');
    }
  };

  const handleDeleteVoter = async (voter) => {
    setActionId(String(voter._id));
    setError('');
    setSuccessMsg('');
    try {
      await api.delete(`/users/${voter._id}`);
      setVoters((prev) =>
        prev.filter((item) => String(item._id) !== String(voter._id))
      );
      setSuccessMsg(`Removed ${voter.name} (${voter.userId}).`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to remove user');
    } finally {
      setActionId('');
    }
  };

  const filteredVoters = voters.filter((voter) => {
    if (statusFilter === 'all') return true;
    return (voter.voterIdStatus || 'Verified') === statusFilter;
  });

  const pendingCount = voters.filter(
    (v) => v.role === 'student' && (v.voterIdStatus || 'Verified') === 'Pending'
  ).length;

  return (
    <div className="page-container">
      <div className="row-between">
        <div>
          <h1 className="dashboard-title">Voters List</h1>
          <p className="text-xs">
            {voters.length} total • {pendingCount} pending approval
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/admin/dashboard')}
          className="btn btn-secondary btn-sm"
        >
          ← Back
        </button>
      </div>

      <div className="pill-tabs">
        {[
          { key: 'all', label: 'All' },
          { key: 'Pending', label: `Pending (${pendingCount})` },
          { key: 'Verified', label: 'Verified' },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setStatusFilter(tab.key)}
            className={`pill-tab ${statusFilter === tab.key ? 'active' : ''}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {successMsg && <div className="alert alert-success">{successMsg}</div>}

      {loading ? (
        <div className="card">
          <p className="text-muted">Loading voters...</p>
        </div>
      ) : filteredVoters.length === 0 ? (
        <div className="card text-center">
          <p className="text-muted">No users found for this filter.</p>
        </div>
      ) : (
        <div className="stack-sm">
          {filteredVoters.map((voter) => {
            const voterStatus = voter.voterIdStatus || 'Verified';
            const isVerified = voterStatus === 'Verified';
            const isBusy = actionId === String(voter._id);

            return (
              <div key={voter._id} className="card card-compact voter-row">
                <div className="voter-info">
                  <div className="voter-header">
                    <strong>{voter.name}</strong>
                    <span
                      className={`badge ${
                        isVerified ? 'badge-open' : 'badge-not-voted'
                      }`}
                    >
                      {voterStatus}
                    </span>
                    <span className="badge badge-neutral">{voter.role}</span>
                  </div>
                  <div className="text-xs">
                    ID: {voter.userId}
                    {voter.departmentOrArea ? `  ${voter.departmentOrArea}` : ''}
                  </div>
                  <div className="text-xs">{voter.email}</div>
                </div>

                <div className="row-center">
                  {voter.role === 'student' && !isVerified && (
                    <button
                      type="button"
                      onClick={() => handleApproveVoter(voter)}
                      disabled={isBusy}
                      className="btn btn-primary btn-sm"
                    >
                      {isBusy ? '...' : 'Accept'}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleDeleteVoter(voter)}
                    disabled={isBusy}
                    title={`Delete ${voter.name}`}
                    className="btn btn-danger btn-sm"
                  >
                    ✕
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

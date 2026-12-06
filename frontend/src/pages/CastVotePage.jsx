import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/client';
import CandidateCard from '../components/CandidateCard';

export default function CastVotePage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [election, setElection] = useState(null);
  const [selectedChoice, setSelectedChoice] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadElection = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get('/elections');
        const found = (data.elections || []).find(
          (item) => String(item._id) === String(id)
        );
        if (!found) {
          setError('Election not found.');
        } else if (found.hasVoted) {
          navigate(`/elections/${id}/results`, { replace: true });
        } else {
          setElection(found);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load ballot');
      } finally {
        setLoading(false);
      }
    };
    loadElection();
  }, [id, navigate]);

  const handleConfirmVote = async () => {
    if (!selectedChoice) return;
    setSubmitting(true);
    setError('');
    try {
      const payload =
        selectedChoice === 'NOTA'
          ? { choiceType: 'NOTA' }
          : { choiceType: 'candidate', candidateId: selectedChoice };

      await api.post(`/elections/${id}/vote`, payload);
      navigate(`/elections/${id}/results`, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Could not submit your vote');
      setConfirmOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="card">
          <p className="text-muted">Loading ballot...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="card stack-lg">
        <div>
          <span className="badge badge-open">OFFICIAL BALLOT</span>
          <h1 className="ballot-title">Cast Your Vote</h1>
          {election && (
            <p className="text-muted">
              {election.title} • {election.position}
            </p>
          )}
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        {election && (
          <div className="stack-sm">
            {election.candidates.map((candidate) => (
              <CandidateCard
                key={candidate._id}
                name={candidate.name}
                subtitle={candidate.subtitleOrParty}
                selected={selectedChoice === String(candidate._id)}
                onSelect={() => setSelectedChoice(String(candidate._id))}
              />
            ))}

            {election.allowNota && (
              <CandidateCard
                name="NOTA"
                subtitle="None of the Above"
                isNota
                selected={selectedChoice === 'NOTA'}
                onSelect={() => setSelectedChoice('NOTA')}
              />
            )}
          </div>
        )}

        {confirmOpen && (
          <div className="confirm-box">
            <p className="confirm-text">
              Confirm your vote? Once submitted, it cannot be changed.
            </p>
            <div className="grid-2">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setConfirmOpen(false)}
                disabled={submitting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={handleConfirmVote}
                disabled={submitting}
              >
                {submitting ? 'Submitting...' : 'Yes, Submit Vote'}
              </button>
            </div>
          </div>
        )}

        <div className="grid-2">
          <button
            type="button"
            onClick={() => navigate('/elections')}
            className="btn btn-secondary"
            disabled={submitting}
          >
            ← Back
          </button>
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="btn btn-primary"
            disabled={!selectedChoice || submitting}
          >
            Submit ✓
          </button>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/client';

export default function ElectionResultsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadResults = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.get(`/elections/${id}/results`);
        setData(res.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load results');
      } finally {
        setLoading(false);
      }
    };
    loadResults();
  }, [id]);

  return (
    <div className="page-container">
      <div className="card">
        <div className="text-center stack-sm">
          <div>
            <span className="badge badge-open">ELECTION RESULTS</span>
          </div>
          <h1 className="dashboard-title">
            {data?.election?.title || 'Vote Tally'}
          </h1>
          {data?.election && (
            <p className="text-muted">
              {data.election.position} • {data.election.departmentOrTerm}
            </p>
          )}
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        {loading ? (
          <p className="text-muted text-center">Calculating results...</p>
        ) : data ? (
          <>
            <div className="winner-banner">
              <div>
                <div className="winner-label">
                  {data.election.status === 'closed' ? 'FINAL WINNER' : 'CURRENT LEADER'}
                </div>
                <div className="winner-name">
                  {data.summary.winner
                    ? data.summary.winner.name
                    : data.summary.isTie
                    ? 'Tied at Top'
                    : 'No Votes Cast Yet'}
                </div>
                {data.summary.winner && (
                  <div className="winner-votes">
                    {data.summary.winner.votesCount} votes ({data.summary.winner.percentage}%)
                  </div>
                )}
              </div>
              <div className="trophy-box">🏆</div>
            </div>

            <div className="stack-md">
              <div className="row-between">
                <h2 className="section-title">Vote Breakdown</h2>
                <span className="text-xs">{data.summary.totalVotes} Total Votes</span>
              </div>

              <div className="stack-md">
                {data.breakdown.map((item) => (
                  <div key={item._id}>
                    <div className="result-row-header">
                      <span>
                        <strong>{item.name}</strong>{' '}
                        {item.subtitleOrParty && (
                          <span className="text-muted">• {item.subtitleOrParty}</span>
                        )}
                      </span>
                      <span className="result-percent">
                        {item.percentage}% ({item.votesCount})
                      </span>
                    </div>
                    <div className="progress-track">
                      <div
                        className={`progress-fill ${item.isNota ? 'nota' : ''}`}
                        style={{ width: `${item.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="stats-box">
              <div>
                <div className="text-xs">Total Votes</div>
                <div className="stat-value">{data.summary.totalVotes}</div>
              </div>
              <div>
                <div className="text-xs">Voter Turnout</div>
                <div className="stat-value success">
                  {data.summary.turnoutPercentage}%
                </div>
              </div>
            </div>
          </>
        ) : null}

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

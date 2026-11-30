import { Link } from 'react-router-dom';

export default function ElectionCard({
  election,
  userRole,
  onToggleStatus,
  toggling = false,
}) {
  const isOpen = election.status === 'open';
  const canVote = userRole === 'student' && isOpen && !election.hasVoted;

  return (
    <div className="card">
      <div className="row-between">
        <span className={`badge ${isOpen ? 'badge-open' : 'badge-closed'}`}>
          {isOpen ? 'Voting Open' : 'Voting Closed'}
        </span>

        {userRole === 'student' && (
          <span
            className={`badge ${
              election.hasVoted ? 'badge-open' : 'badge-not-voted'
            }`}
          >
            {election.hasVoted ? 'Voted' : 'Not Voted'}
          </span>
        )}
      </div>

      <h2 className="election-title">{election.title}</h2>
      <p className="election-meta">
        {election.position} • {election.departmentOrTerm}
      </p>

      {election.description && <p className="election-meta">{election.description}</p>}

      <div className="election-actions">
        {canVote && (
          <Link
            to={`/elections/${election._id}/vote`}
            className="btn btn-primary btn-sm btn-grow"
          >
            Cast Your Vote →
          </Link>
        )}

        {userRole === 'admin' && typeof onToggleStatus === 'function' && (
          <button
            type="button"
            onClick={() => onToggleStatus(election)}
            disabled={toggling}
            className="btn btn-secondary btn-sm"
          >
            {toggling ? 'Updating...' : isOpen ? 'Close Voting' : 'Open Voting'}
          </button>
        )}

        <Link
          to={`/elections/${election._id}/results`}
          className={`btn btn-dark btn-sm ${canVote ? '' : 'btn-grow'}`}
        >
          View Results
        </Link>
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import Header from '../components/Header';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [elections, setElections] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadElections = async () => {
      try {
        const { data } = await api.get('/elections');
        setElections(data.elections || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadElections();
  }, []);

  const openElections = elections.filter((e) => e.status === 'open');
  const pendingVotes = openElections.filter((e) => !e.hasVoted);
  const featuredElection = openElections[0] || elections[0];

  return (
    <div className="page-container">
      <Header />

      <div className="stack-lg">
        <div className="card stack-md">
          <div className="row-between">
            <div>
              <p className="text-xs">STUDENT PORTAL</p>
              <h1 className="dashboard-title">Hello, {user?.name || 'Student'}!</h1>
              <p className="text-muted">
                {user?.departmentOrArea || 'General Voter'} • ID: {user?.userId}
              </p>
            </div>
            <span className={`badge ${pendingVotes.length > 0 ? 'badge-not-voted' : 'badge-open'}`}>
              {pendingVotes.length > 0 ? `${pendingVotes.length} Not Voted` : 'All Caught Up'}
            </span>
          </div>

          <Link to="/elections" className="btn btn-primary btn-block">
            Browse Active Elections ({openElections.length} Open)
          </Link>
        </div>

        <div className="card stack-md">
          <div className="row-between">
            <h2 className="section-title">Election Overview</h2>
            <Link to="/elections" className="link-btn">
              View All
            </Link>
          </div>

          {loading ? (
            <p className="text-muted">Loading elections...</p>
          ) : featuredElection ? (
            <div className="stack-sm">
              <div className="row-between">
                <span className="featured-title">{featuredElection.title}</span>
                <span
                  className={`badge ${
                    featuredElection.status === 'open' ? 'badge-open' : 'badge-closed'
                  }`}
                >
                  {featuredElection.status === 'open' ? 'Voting Open' : 'Voting Closed'}
                </span>
              </div>
              <p className="text-muted">
                Position: {featuredElection.position} • {featuredElection.departmentOrTerm}
              </p>
              <div className="election-actions">
                {featuredElection.status === 'open' && !featuredElection.hasVoted && (
                  <Link
                    to={`/elections/${featuredElection._id}/vote`}
                    className="btn btn-primary btn-sm btn-grow"
                  >
                    Cast Your Vote
                  </Link>
                )}
                <Link
                  to={`/elections/${featuredElection._id}/results`}
                  className="btn btn-dark btn-sm btn-grow"
                >
                  View Results
                </Link>
              </div>
            </div>
          ) : (
            <p className="text-muted">No elections published yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}

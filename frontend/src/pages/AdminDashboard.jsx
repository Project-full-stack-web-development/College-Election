import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import Header from '../components/Header';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [elections, setElections] = useState([]);

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const { data } = await api.get('/elections');
        setElections(data.elections || []);
      } catch (err) {
        console.error(err);
      }
    };
    fetchSummary();
  }, []);

  const latestElection = elections[0];

  return (
    <div className="page-container">
      <Header showProfile={false} />

      <div className="stack-lg">
        <div className="card stack-md">
          <div>
            <span className="badge badge-open">ADMIN CONTROLS</span>
            <h1 className="dashboard-title">Hello, {user?.name || 'Admin'}!</h1>
            <p className="text-muted">
              Manage elections, candidate lists, registered voters, and live results.
            </p>
          </div>
          <Link to="/admin/elections/new" className="btn btn-primary btn-block">
            + Create Election List
          </Link>
        </div>

        <div className="grid-2">
          <Link to="/elections" className="card card-link">
            <div className="stat-card-title">Active Elections</div>
            <div className="text-xs">
              {elections.length} total election{elections.length === 1 ? '' : 's'}
            </div>
          </Link>

          <Link to="/admin/voters" className="card card-link">
            <div className="stat-card-title">Voters List</div>
            <div className="text-xs">View & manage voters</div>
          </Link>
        </div>

        <div className="card stack-md">
          <div>
            <h2 className="section-title">Election Results</h2>
            <p className="text-muted">
              {latestElection
                ? `Latest: ${latestElection.title} (${latestElection.totalVotes ?? 0} votes)`
                : 'Create an election to start collecting votes.'}
            </p>
          </div>
          {latestElection ? (
            <Link to={`/elections/${latestElection._id}/results`} className="btn btn-dark btn-block">
              View Results →
            </Link>
          ) : (
            <Link to="/elections" className="btn btn-secondary btn-block">
              Go to Elections
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

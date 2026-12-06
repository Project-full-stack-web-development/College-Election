// Results: pick an election at the top, see the leader and each candidate's share.
// Nobody (students or admins) sees the numbers until the release time the admin chose.
// Until then the server sends no vote counts, and we show a "not released yet" message.
// Props: elections, startId (the election to show first)
import { useState } from 'react';
import Header from '../components/Header.jsx';
import Icon from '../components/Icon.jsx';
import ResultBar from '../components/ResultBar.jsx';
import { formatDateTime } from '../dateUtils.js';

export default function ResultsScreen({ elections, startId }) {
  const [selectedId, setSelectedId] = useState(startId || (elections[0] && elections[0].id));
  // If the selected election was deleted, fall back to the first one
  const election = elections.find((e) => e.id === selectedId) || elections[0];

  if (!election) {
    return (
      <div className="view">
        <Header title="Results" />
        <p className="mut">No elections yet.</p>
      </div>
    );
  }

  // The election chips at the top
  const chips = (
    <div className="chips">
      {elections.map((e) => (
        <button key={e.id} className={e.id === election.id ? 'on' : ''} onClick={() => setSelectedId(e.id)}>
          {e.position}
        </button>
      ))}
    </div>
  );

  // Vote counts are null when the server is hiding them
  const hidden = election.candidates.some((c) => c.votes === null);

  if (hidden) {
    return (
      <div className="view">
        <Header title="Results" />
        {chips}
        <div className="card mt" style={{ textAlign: 'center', padding: 28 }}>
          <div className="av" style={{ margin: '0 auto 12px', width: 56, height: 56 }}>
            <Icon name="lock" />
          </div>
          <h2>Results not released yet</h2>
          <p className="mut" style={{ marginTop: 8 }}>
            {election.resultsAt
              ? 'The results will be released on ' + formatDateTime(election.resultsAt) + '.'
              : 'The results will be available after voting ends.'}
          </p>
        </div>
      </div>
    );
  }

  // Work out the numbers
  const totalVotes = election.candidates.reduce((sum, c) => sum + c.votes, 0);
  const leader = [...election.candidates].sort((a, b) => b.votes - a.votes)[0];
  const percentOf = (votes) => (totalVotes === 0 ? 0 : Math.round((votes / totalVotes) * 100));

  return (
    <div className="view">
      <Header title="Results" />
      {chips}

      <div className="hero mt">
        <span className="pill wait">Final result</span>
        <div style={{ opacity: 0.8, marginTop: 14, fontSize: 13 }}>{election.title}</div>
        <div style={{ fontSize: 12, opacity: 0.7, marginTop: 10 }}>Leading</div>
        <h1 style={{ fontSize: 30 }}>{leader.name}</h1>
        <div style={{ marginTop: 6, fontWeight: 600 }}>
          {percentOf(leader.votes)}% of {totalVotes} votes
        </div>
      </div>

      <div className="card mt">
        <h2>Vote breakdown</h2>
        {election.candidates.map((candidate) => (
          <ResultBar key={candidate.id} name={candidate.name} percent={percentOf(candidate.votes)} />
        ))}
        <div className="mut mt">Total votes {totalVotes} · Voter turnout 68%</div>
      </div>
    </div>
  );
}

// An election in the admin list:
//   - shows when students will be able to see the results, and "Change" to edit that time
//   - Results button (locked until the release time) and Close/Reopen button
//   - Delete (asks "are you sure?" first)
// If the end time has passed, Close/Reopen is disabled.
// Props: election, onToggle(id), onSetResultsTime(id, value), onDelete(id), onResults(id)
import { useState } from 'react';
import StatusPill from './StatusPill.jsx';
import { formatDateTime, toLocalInput } from '../dateUtils.js';

export default function AdminElectionCard({ election, onToggle, onSetResultsTime, onDelete, onResults }) {
  const [editing, setEditing] = useState(false);
  const [release, setRelease] = useState(toLocalInput(election.resultsAt));
  const [confirmDelete, setConfirmDelete] = useState(false);

  const isClosed = election.state === 'closed';

  let buttonText = 'Close voting';
  if (election.expired) buttonText = 'Deadline passed';
  else if (isClosed) buttonText = 'Reopen';

  let resultsText = 'Results appear after voting ends';
  if (election.released) resultsText = 'Results are released';
  else if (election.resultsAt) resultsText = 'Results release: ' + formatDateTime(election.resultsAt);

  function save() {
    onSetResultsTime(election.id, release);
    setEditing(false);
  }

  return (
    <div className="card">
      <div className="row sp">
        <StatusPill state={election.state} />
        <span className="mut">{election.total} votes</span>
      </div>
      <h2 style={{ margin: '10px 0 6px' }}>{election.title}</h2>

      <div className="row sp" style={{ marginBottom: 12 }}>
        <span className="mut">{resultsText}</span>
        <button style={{ color: 'var(--p)', fontWeight: 600, fontSize: 13 }} onClick={() => setEditing(!editing)}>
          {editing ? 'Cancel' : 'Change'}
        </button>
      </div>

      {editing && (
        <div style={{ marginBottom: 12 }}>
          <label style={{ marginTop: 0 }}>Release results at</label>
          <input type="datetime-local" value={release} onChange={(e) => setRelease(e.target.value)} />
          <button className="btn mt" style={{ padding: 11 }} disabled={release === ''} onClick={save}>
            Save release time
          </button>
        </div>
      )}

      <div className="row">
        <button className="btn ghost" style={{ padding: 11 }} onClick={() => onResults(election.id)}>
          {election.released ? 'Results' : 'Results (locked)'}
        </button>
        <button
          className="btn"
          disabled={election.expired}
          style={isClosed ? { padding: 11 } : { padding: 11, background: 'var(--bad)' }}
          onClick={() => onToggle(election.id)}
        >
          {buttonText}
        </button>
      </div>

      {/* Delete: first press asks for confirmation */}
      {!confirmDelete ? (
        <button
          style={{ display: 'block', margin: '14px auto 0', color: 'var(--bad)', fontWeight: 600, fontSize: 13 }}
          onClick={() => setConfirmDelete(true)}
        >
          Delete election
        </button>
      ) : (
        <div style={{ marginTop: 14, textAlign: 'center' }}>
          <p style={{ fontSize: 13, fontWeight: 600 }}>Delete this election and all its votes? This cannot be undone.</p>
          <div className="row" style={{ marginTop: 10 }}>
            <button className="btn ghost" style={{ padding: 11 }} onClick={() => setConfirmDelete(false)}>
              Cancel
            </button>
            <button className="btn" style={{ padding: 11, background: 'var(--bad)' }} onClick={() => onDelete(election.id)}>
              Yes, delete
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

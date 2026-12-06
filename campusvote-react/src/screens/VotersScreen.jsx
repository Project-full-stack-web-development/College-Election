// Admin list of voters: search, add and remove.
// The admin adds a name and student ID. The student sets their own password later.
// Props: voters, onAdd(name, studentId), onDelete(pk)
import { useState } from 'react';
import Header from '../components/Header.jsx';
import Icon from '../components/Icon.jsx';

// Text under each voter's ID
function voterStatus(voter) {
  if (!voter.passwordSet) return 'Waiting to sign up';
  return voter.faceEnrolled ? 'Face enrolled' : 'Face not enrolled';
}

export default function VotersScreen({ voters, onAdd, onDelete }) {
  const [search, setSearch] = useState('');
  const [newName, setNewName] = useState('');
  const [newId, setNewId] = useState('');

  // Keep only voters whose name or ID contains the search text
  const text = search.toLowerCase();
  const shown = voters.filter((v) => (v.name + v.studentId).toLowerCase().includes(text));

  function addVoter() {
    if (newName.trim() === '' || newId.trim() === '') return;
    onAdd(newName.trim(), newId.trim());
    setNewName('');
    setNewId('');
  }

  return (
    <div className="view">
      <Header title="Voters list" />

      <input placeholder="Search voters" value={search} onChange={(e) => setSearch(e.target.value)} />

      <div className="row mt">
        <input placeholder="Student ID" value={newId} onChange={(e) => setNewId(e.target.value)} />
        <input placeholder="Full name" value={newName} onChange={(e) => setNewName(e.target.value)} />
      </div>
      <button className="btn mt" onClick={addVoter}>Add voter</button>
      <p className="mut" style={{ marginTop: 8 }}>The student sets their own password the first time they sign in.</p>

      <div className="mut mt">{shown.length} of {voters.length} voters</div>

      <div className="g" style={{ marginTop: 10 }}>
        {shown.map((voter) => (
          <div key={voter.pk} className="card row" style={{ padding: '12px 14px' }}>
            <div className="av">{voter.name[0]}</div>
            <div>
              <b>{voter.name}</b>
              <div className="mut">
                {voter.studentId} · {voterStatus(voter)}
              </div>
            </div>
            <button style={{ marginLeft: 'auto', color: 'var(--bad)' }} onClick={() => onDelete(voter.pk)}>
              <Icon name="trash" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

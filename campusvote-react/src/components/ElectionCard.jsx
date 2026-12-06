// One election in a list. Shows the title, status and a vote button.
// Props:  election   the election to show
//         hasVoted   true if this student already voted in it
//         onVote     function to call when the button is pressed
import StatusPill from './StatusPill.jsx';

export default function ElectionCard({ election, hasVoted, onVote }) {
  const canVote = election.state === 'open' && !hasVoted;

  let buttonText = 'Cast your vote';
  if (election.state === 'closed') buttonText = 'Voting closed';
  else if (election.state === 'upcoming') buttonText = 'Not open yet';
  else if (hasVoted) buttonText = 'You have voted';

  let note = 'Voting ended';
  if (election.state === 'open') note = 'Ends ' + election.deadline;
  if (election.state === 'upcoming') note = 'Opens ' + election.startsOn;

  return (
    <div className="card">
      <div className="row sp">
        <StatusPill state={election.state} />
        <span className="mut">{note}</span>
      </div>
      <h2 style={{ margin: '12px 0 2px' }}>{election.title}</h2>
      <div className="mut">Position: {election.position}</div>
      <button
        className={canVote ? 'btn mt' : 'btn ghost mt'}
        disabled={!canVote}
        onClick={() => onVote(election)}
      >
        {buttonText}
      </button>
    </div>
  );
}

// Student home: greeting, banner with a live countdown, quick actions,
// campus turnout and the elections that are open right now.
// Props: me, stats, elections, votedIds, onVote(election), onNavigate(screenName)
import Icon from '../components/Icon.jsx';
import QuickAction from '../components/QuickAction.jsx';
import CountdownTimer from '../components/CountdownTimer.jsx';
import ElectionCard from '../components/ElectionCard.jsx';

export default function HomeScreen({ me, stats, elections, votedIds, onVote, onNavigate }) {
  const openElections = elections.filter((e) => e.open);
  const waiting = openElections.filter((e) => !votedIds.includes(e.id)).length;

  // The open election that ends first is the one we count down to
  const ending = openElections
    .filter((e) => e.endDate)
    .sort((a, b) => new Date(a.endDate) - new Date(b.endDate))[0];
  const endTime = ending ? new Date(ending.endDate).getTime() : undefined; // the exact moment voting ends

  return (
    <div className="view">
      <div className="row sp">
        <div className="row">
          <div className="av">{me.name.slice(0, 2).toUpperCase()}</div>
          <div>
            <div className="mut">Welcome back</div>
            <h2>Hello, {me.name}!</h2>
          </div>
        </div>
        <button className="back" style={{ position: 'relative' }} onClick={() => onNavigate('notes')}>
          <Icon name="bell" />
          <i className="dot" />
        </button>
      </div>

      <div className="hero mt">
        <span className="pill wait">{waiting > 0 ? "You haven't voted yet" : 'All votes cast'}</span>
        <h1 style={{ margin: '14px 0 4px' }}>Your vote matters!</h1>
        {ending ? (
          <>
            <p style={{ opacity: 0.85, fontSize: 14 }}>{ending.title} closes in</p>
            {/* when the countdown reaches zero, reload so the election shows as closed */}
            <CountdownTimer endTime={endTime} onFinish={() => onNavigate('home')} />
          </>
        ) : (
          <p style={{ opacity: 0.85, fontSize: 14, margin: '8px 0 14px' }}>No election is closing soon.</p>
        )}
        <button
          className="btn"
          style={{ background: '#fff', color: 'var(--p)', boxShadow: 'none', width: 'auto', padding: '12px 22px' }}
          onClick={() => onNavigate('elections')}
        >
          Go to voting
        </button>
      </div>

      <div className="row sp" style={{ marginTop: 22, padding: '0 4px' }}>
        <QuickAction icon="vote" label="Vote" onClick={() => onNavigate('elections')} />
        <QuickAction icon="chart" label="Results" onClick={() => onNavigate('results')} />
        <QuickAction icon="bell" label="Alerts" onClick={() => onNavigate('notes')} />
        <QuickAction icon="user" label="Profile" onClick={() => onNavigate('profile')} />
      </div>

      <h2>Campus turnout</h2>
      <div className="card">
        <div className="row sp">
          <b>{stats.turnout}% have voted</b>
          <span className="mut">Goal 80%</span>
        </div>
        <div className="bar"><i style={{ width: stats.turnout + '%' }} /></div>
      </div>

      <h2>Open now</h2>
      <div className="g">
        {openElections.map((election) => (
          <ElectionCard
            key={election.id}
            election={election}
            hasVoted={votedIds.includes(election.id)}
            onVote={onVote}
          />
        ))}
        {openElections.length === 0 && <p className="mut">No open elections right now.</p>}
      </div>
    </div>
  );
}

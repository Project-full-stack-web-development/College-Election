// Small tag showing the election status. Usage: <StatusPill state="open" />
// state is 'open', 'closed' or 'upcoming'.

export default function StatusPill({ state }) {
  if (state === 'upcoming') {
    return <span className="pill" style={{ background: 'rgba(217,119,6,.14)', color: '#b45309' }}>Upcoming</span>;
  }
  const open = state === 'open';
  return <span className={'pill ' + (open ? 'open' : 'closed')}>{open ? 'Open' : 'Closed'}</span>;
}

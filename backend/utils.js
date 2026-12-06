// Small helpers shared by the routes.

// Forwards errors from async route handlers to the error middleware.
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// Creates an error with an HTTP status code.
const httpError = (status, message) => Object.assign(new Error(message), { status });

const DAY = 24 * 60 * 60 * 1000;

// The exact moment voting ends (or null if there is no end date).
// New elections store an exact time. Older ones stored only a date, so we treat that as the END of that day.
function endMoment(e) {
  if (!e.endDate) return null;
  const t = e.endDate.getTime();
  if (e.timed) return t;
  return t % DAY === 0 ? t + DAY : t;
}

// Has the deadline passed?
function isExpired(e) {
  const end = endMoment(e);
  return end !== null && Date.now() >= end;
}

// The real status of an election right now:
//   'open'     voting is allowed
//   'closed'   the admin closed it, or the end time has passed
//   'upcoming' the start time is still in the future
function electionState(e) {
  if (!e.open || isExpired(e)) return 'closed';
  if (e.startDate && Date.now() < e.startDate.getTime()) return 'upcoming';
  return 'open';
}

// Can students see the vote counts yet?
// Yes once voting is over AND (if the admin set a release time) that time has come.
function resultsReleased(e) {
  if (electionState(e) !== 'closed') return false;
  if (!e.resultsAt) return true;
  return Date.now() >= e.resultsAt.getTime();
}

// Converts an Election document into the shape the front end expects.
// Candidate vote counts are only included once the results are released, for EVERYONE (admins too).
// We remove them here on the SERVER, so nobody can find them by looking at network requests.
// Admins always get the total number of votes (just the count, not who is winning).
function view(e, isAdmin = false) {
  const end = endMoment(e);
  const state = electionState(e);
  const released = resultsReleased(e);
  const total = e.candidates.reduce((sum, c) => sum + c.votes, 0);
  return {
    id: e.num,
    t: e.title,
    pos: e.post,
    state,
    open: state === 'open',
    expired: isExpired(e),
    timed: Boolean(e.timed),
    released,
    total: isAdmin || released ? total : null,
    resultsAt: e.resultsAt ? e.resultsAt.toISOString() : null,
    dl: state === 'closed' ? 'Closed' : 'TBA',
    end: end !== null ? new Date(end).toISOString() : null,
    endDay: e.endDay || (end !== null ? new Date(end - 1).toISOString().slice(0, 10) : null),
    start: e.startDate ? e.startDate.toISOString() : null,
    c: e.candidates.map((c) => ({ id: c._id.toString(), n: c.name, v: released ? c.votes : null })),
  };
}

module.exports = { wrap, httpError, view, electionState, isExpired, endMoment };

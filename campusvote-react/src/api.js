// All data goes through this file. Components never call fetch() directly.
//
//   DEMO_MODE = false  -> talks to the Node/Express + MongoDB backend (the "backend" folder).
//   DEMO_MODE = true   -> uses sampleData.js in memory. No backend needed (good for a quick demo).

import { sampleElections, sampleVoters, sampleVotedIds } from './sampleData.js';
import { formatDateTime } from './dateUtils.js';

const DEMO_MODE = false;

// ----- demo "database" (lives in memory, resets when you refresh the page) -----
let demoElections = sampleElections.map((e) => ({
  ...e,
  endDate: e.open ? new Date(Date.now() + (11 * 24 + 4) * 3600 * 1000).toISOString() : null, // demo: ends in 11 days
  candidates: e.candidates.map((c) => ({ ...c })),
}));
let demoVoters = [...sampleVoters];
let demoVotedIds = [...sampleVotedIds];

// ----- helpers for the real backend -----
let token = null; // the login token we get from the server

async function request(path, method = 'GET', body) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = 'Bearer ' + token;

  let response;
  try {
    response = await fetch('/api' + path, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (error) {
    throw new Error('Cannot reach the server. Is the backend running?');
  }

  if (!response.ok) {
    let message = 'Cannot reach the server. Is the backend running?';
    try {
      message = (await response.json()).message || message;
    } catch (error) {
      // the server did not send JSON, keep the default message
    }
    throw new Error(message);
  }
  if (response.status === 204) return null; // 204 = success with no content
  return response.json();
}

// The backend uses short names (t, pos, c...). We rename them so our components read clearly.
// "2026-12-06" -> "Dec 6"
function dayLabel(day) {
  return new Date(day + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function cleanElection(e) {
  return {
    id: e.id,
    title: e.t,
    position: e.pos,
    state: e.state,                                  // 'open', 'closed' or 'upcoming'
    expired: e.expired,                              // true if the end date has passed
    deadline: e.timed ? formatDateTime(e.end) : e.endDay ? dayLabel(e.endDay) : 'TBA', // shown as "Ends Dec 6, 9:00 PM"
    startsOn: e.start ? formatDateTime(e.start) : '',
    released: e.released,                            // can students see the results yet?
    resultsAt: e.resultsAt,                          // when the results are released (or null)
    total: e.total,                                  // total number of votes (null for students until released)
    endDate: e.end,                                  // exact moment voting ends (for the countdown)
    open: e.open,
    candidates: e.c.map((c) => ({ id: c.id, name: c.n, votes: c.v })),
  };
}

function cleanVoter(v) {
  return { pk: v.pk, name: v.n, studentId: v.id, faceEnrolled: v.f, passwordSet: v.p };
}

// ================= functions the app uses =================

export async function login(id, password, role) {
  if (DEMO_MODE) {
    if (!id || !password) throw new Error('Enter your ID and password');
    return { role, name: role === 'admin' ? 'Admin' : 'Alexander' };
  }
  const data = await request('/auth/login', 'POST', { id, password, role });
  token = data.token;
  return { role: data.role, name: data.name };
}

// A student the admin added sets their own password for the first time, and is signed in.
export async function register(id, name, password) {
  if (DEMO_MODE) {
    if (!id || !name || password.length < 6) throw new Error('Fill in all the fields (password: at least 6 characters)');
    return { role: 'student', name };
  }
  const data = await request('/auth/register', 'POST', { id, name, password });
  token = data.token;
  return { role: data.role, name: data.name };
}

export function logout() {
  token = null;
}

// The signed-in user's details (name, ID, email, department...)
export async function getMe(role) {
  if (DEMO_MODE) {
    return {
      name: role === 'admin' ? 'Admin' : 'Alexander', studentId: role === 'admin' ? 'admin01' : 'S1001',
      email: 'student@college.edu', department: 'Computer Science', academicYear: '2nd year', faceEnrolled: true,
    };
  }
  return request('/me');
}

// Numbers for the dashboards: voters, turnout, face checks
export async function getStats() {
  if (DEMO_MODE) return { voters: 1240, turnout: 68, faceOk: 842, faceRejected: 6 };
  return request('/stats');
}

export async function getElections() {
  if (DEMO_MODE) {
    // copies, so React notices the change
    return demoElections.map((e) => ({
      ...e, state: e.open ? 'open' : 'closed', expired: false, released: true, resultsAt: null,
      total: e.candidates.reduce((sum, c) => sum + c.votes, 0),
    }));
  }
  const list = await request('/elections');
  return list.map(cleanElection);
}

export async function getVotedIds() {
  if (DEMO_MODE) return [...demoVotedIds];
  return request('/me/voted');
}

// descriptor = the 128 numbers from faceRecognition.js (or null if no face was found)
export async function verifyFace(descriptor) {
  if (DEMO_MODE) return { match: true, confidence: '98.4' };
  return request('/face/verify', 'POST', { descriptor });
}

export async function castVote(electionId, candidateId) {
  if (DEMO_MODE) {
    const election = demoElections.find((e) => e.id === electionId);
    const candidate = election.candidates.find((c) => c.id === candidateId);
    candidate.votes += 1;
    demoVotedIds.push(electionId);
    return { receipt: 'CV-' + Math.random().toString(36).slice(2, 8).toUpperCase() };
  }
  return request('/elections/' + electionId + '/vote', 'POST', { candidateId });
}

// ----- admin -----

export async function createElection(data) {
  if (DEMO_MODE) {
    const newId = demoElections.length ? Math.max(...demoElections.map((e) => e.id)) + 1 : 1;
    const candidates = [...data.candidates, 'NOTA'].map((name, i) => ({ id: Date.now() + i, name, votes: 0 }));
    demoElections.unshift({
      id: newId, title: data.title, position: data.position || 'Position',
      deadline: data.endDate ? formatDateTime(data.endDate) : 'TBA', open: true, candidates,
    });
    return;
  }
  // The admin picks date + time. We convert them to exact moments before sending.
  const toISO = (value) => (value ? new Date(value).toISOString() : null);
  await request('/admin/elections', 'POST', {
    title: data.title, position: data.position, academicYear: data.academicYear,
    startDate: toISO(data.startDate), endDate: toISO(data.endDate), resultsAt: toISO(data.resultsAt),
    description: data.description, candidates: data.candidates,
  });
}

export async function toggleElection(id) {
  if (DEMO_MODE) {
    const election = demoElections.find((e) => e.id === id);
    election.open = !election.open;
    election.deadline = election.open ? 'TBA' : 'Closed';
    return;
  }
  await request('/admin/elections/' + id + '/toggle', 'POST');
}

// Delete an election and all its votes
export async function deleteElection(id) {
  if (DEMO_MODE) {
    demoElections = demoElections.filter((e) => e.id !== id);
    return;
  }
  await request('/admin/elections/' + id, 'DELETE');
}

// Change when students can see the results.
export async function setResultsTime(id, value) {
  if (DEMO_MODE) return;
  await request('/admin/elections/' + id + '/results-time', 'POST', {
    resultsAt: new Date(value).toISOString(),
  });
}

export async function getVoters() {
  if (DEMO_MODE) return [...demoVoters];
  const list = await request('/admin/voters');
  return list.map(cleanVoter);
}

export async function addVoter(name, studentId) {
  if (DEMO_MODE) {
    demoVoters.push({ pk: Date.now(), name, studentId, faceEnrolled: false, passwordSet: false });
    return;
  }
  await request('/admin/voters', 'POST', { name, studentId });
}

export async function deleteVoter(pk) {
  if (DEMO_MODE) {
    demoVoters = demoVoters.filter((v) => v.pk !== pk);
    return;
  }
  await request('/admin/voters/' + pk, 'DELETE');
}

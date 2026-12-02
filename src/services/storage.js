import { createSeedState } from '../data/seed.js';

const DATA_KEY = 'tasknest-data-v1';
const SESSION_KEY = 'tasknest-session-v1';

export function loadWorkspaceData() {
  try {
    const stored = localStorage.getItem(DATA_KEY);
    return stored ? { ...createSeedState(), ...JSON.parse(stored) } : createSeedState();
  } catch {
    return createSeedState();
  }
}

export function saveWorkspaceData(data) {
  try {
    localStorage.setItem(DATA_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function loadSessionId() {
  try { return localStorage.getItem(SESSION_KEY) || ''; }
  catch { return ''; }
}

export function saveSessionId(sessionId) {
  try {
    if (sessionId) localStorage.setItem(SESSION_KEY, sessionId);
    else localStorage.removeItem(SESSION_KEY);
    return true;
  } catch {
    return false;
  }
}

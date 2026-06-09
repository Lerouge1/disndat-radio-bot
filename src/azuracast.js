import fetch from 'node-fetch';

const BASE = 'https://dashboard.disndatradio.com';
const API_KEY = process.env.AZURACAST_API_KEY;

function authHeaders() {
  return API_KEY ? { 'X-API-Key': API_KEY } : {};
}

export async function getNowPlaying(stationId) {
  const res = await fetch(`${BASE}/api/nowplaying/${stationId}`);
  if (!res.ok) throw new Error(`AzuraCast error ${res.status} for ${stationId}`);
  return res.json();
}

export async function getAllNowPlaying() {
  const res = await fetch(`${BASE}/api/nowplaying`);
  if (!res.ok) throw new Error(`AzuraCast error ${res.status}`);
  return res.json();
}

export async function getSchedule(stationId) {
  const res = await fetch(`${BASE}/api/station/${stationId}/schedule`, {
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error(`AzuraCast error ${res.status}`);
  return res.json();
}

export async function searchSongs(stationId, query) {
  const res = await fetch(
    `${BASE}/api/station/${stationId}/requests?${new URLSearchParams({ searchPhrase: query })}`,
    { headers: authHeaders() }
  );
  if (!res.ok) return [];
  const data = await res.json();
  return Array.isArray(data) ? data.slice(0, 10) : [];
}

export async function requestSong(stationId, requestId) {
  const res = await fetch(`${BASE}/api/station/${stationId}/request/${requestId}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
  });
  return res.ok;
}

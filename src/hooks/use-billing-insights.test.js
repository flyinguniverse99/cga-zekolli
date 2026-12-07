const assert = require('node:assert');

function dedupeReviewRequests(requests, matchProfileByName) {
  const map = new Map();
  const getTime = r => {
    const ts = r.submittedAt;
    if (ts && typeof ts.toMillis === 'function') return ts.toMillis();
    if (typeof ts === 'number') return ts;
    if (typeof ts === 'string') return new Date(ts).getTime();
    return 0;
  };
  for (const req of requests) {
    const profileId = matchProfileByName(req);
    if (!profileId) continue;
    const key = `${profileId}-${req.reviewLink}`;
    const existing = map.get(key);
    if (!existing) {
      map.set(key, req);
      continue;
    }
    const existingTime = getTime(existing);
    const newTime = getTime(req);
    if (newTime > existingTime || (newTime === existingTime && (req.attempts || 0) > (existing.attempts || 0))) {
      map.set(key, req);
    }
  }
  return Array.from(map.values());
}

const requests = [
  { id: '1', reviewLink: 'link', submittedAt: 1, attempts: 1 },
  { id: '2', reviewLink: 'link', submittedAt: 2, attempts: 2 }
];

const match = () => 'profile1';
const result = dedupeReviewRequests(requests, match);
assert.strictEqual(result.length, 1);
console.log('retried review appears only once');


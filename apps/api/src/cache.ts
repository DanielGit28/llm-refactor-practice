// Tracks how many times each user profile has been viewed, so the profile
// endpoint can return a lightweight "views" counter without hitting the
// (simulated) database on every request.
//
// PLANTED ISSUE (P4, performance/medium): this Map has no size cap and no
// eviction (no TTL, no LRU). Every distinct key that has ever been viewed --
// including one-off/bot/scraper traffic hitting random IDs -- stays resident
// forever. In a long-running process this is a slow, silent memory leak.
// See ANSWER_KEY.md (P4).

const viewCounts = new Map<string, number>();

export function recordView(userId: string): number {
  const next = (viewCounts.get(userId) ?? 0) + 1;
  viewCounts.set(userId, next);
  return next;
}

export function getViewCount(userId: string): number {
  return viewCounts.get(userId) ?? 0;
}

export function _cacheSizeForTesting(): number {
  return viewCounts.size;
}

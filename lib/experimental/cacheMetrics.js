/**
 * Experimental cache hit/miss and latency metrics tracker.
 */

export function createCacheTracker(namespace = 'default') {
  return {
    namespace,
    hits: 0,
    misses: 0,
    latencies: [],
  };
}

export function trackLookup(tracker, hit, latencyMs = 0) {
  return {
    ...tracker,
    hits: tracker.hits + (hit ? 1 : 0),
    misses: tracker.misses + (hit ? 0 : 1),
    latencies: [...tracker.latencies.slice(-99), Math.max(0, latencyMs)],
  };
}

export function getHitRate(tracker) {
  const total = (tracker?.hits ?? 0) + (tracker?.misses ?? 0);
  if (total === 0) return 0;
  return Number(((tracker.hits / total) * 100).toFixed(1));
}

export function formatCacheSummary(tracker, warnThresholdPct = 70) {
  const hitRate = getHitRate(tracker);
  return {
    namespace: tracker?.namespace ?? 'default',
    hitRate,
    status: hitRate >= warnThresholdPct ? 'healthy' : 'low-hit-rate',
  };
}

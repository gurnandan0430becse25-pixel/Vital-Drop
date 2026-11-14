/**
 * Experimental telemetry aggregation helpers for local diagnostics.
 */

export function createTelemetryBucket(label) {
  return {
    label,
    samples: [],
    createdAt: Date.now(),
  };
}

export function recordSample(bucket, durationMs) {
  if (!bucket || typeof durationMs !== 'number' || Number.isNaN(durationMs)) {
    return bucket;
  }

  return {
    ...bucket,
    samples: [...bucket.samples, durationMs],
  };
}

export function summarizeBucket(bucket) {
  const count = bucket?.samples?.length ?? 0;
  if (count === 0) {
    return { label: bucket?.label ?? 'unknown', count: 0, avgMs: 0 };
  }

  const total = bucket.samples.reduce((sum, value) => sum + value, 0);
  return {
    label: bucket.label,
    count,
    avgMs: Number((total / count).toFixed(2)),
  };
}

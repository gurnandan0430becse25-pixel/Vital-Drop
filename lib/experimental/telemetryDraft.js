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

export function computePercentile(bucket, ratio = 0.95) {
  const samples = [...(bucket?.samples ?? [])].sort((a, b) => a - b);
  if (samples.length === 0) return 0;
  const idx = Math.min(samples.length - 1, Math.max(0, Math.floor(samples.length * ratio)));
  return samples[idx];
}

import type { Call, Filters, Label, Sort } from '../data/types';

export const decide = (score: number, threshold: number): Label =>
  score >= threshold ? 'synthetic' : 'bona fide';

export function errorRates(calls: Call[], threshold: number) {
  let bonaFide = 0;
  let synthetic = 0;
  let falseAlarms = 0;
  let misses = 0;
  for (const call of calls) {
    if (call.label === 'synthetic') {
      synthetic++;
      if (call.score < threshold) misses++;
    } else {
      bonaFide++;
      if (call.score >= threshold) falseAlarms++;
    }
  }
  return {
    falseAlarmRate: bonaFide ? falseAlarms / bonaFide : 0,
    missRate: synthetic ? misses / synthetic : 0,
  };
}

// Equal error rate: tries every score as a threshold and keeps the point where both error rates are closest.
export function equalErrorRate(calls: Call[]) {
  let best = { rate: 0, threshold: 0.5 };
  let smallestGap = Infinity;
  for (const { score } of calls) {
    const { falseAlarmRate, missRate } = errorRates(calls, score);
    const gap = Math.abs(falseAlarmRate - missRate);
    if (gap < smallestGap) {
      smallestGap = gap;
      best = { rate: (falseAlarmRate + missRate) / 2, threshold: score };
    }
  }
  return best;
}

export function filterCalls(calls: Call[], { search, channel, decision }: Filters, threshold: number) {
  const query = search.trim().replaceAll(' ', '');
  return calls.filter(
    (call) =>
      (channel === 'all' || call.channel === channel) &&
      (decision === 'all' || decide(call.score, threshold) === decision) &&
      (!query || call.phone.replaceAll(' ', '').includes(query)),
  );
}

export function sortCalls(calls: Call[], { key, direction }: Sort) {
  const sign = direction === 'asc' ? 1 : -1;
  return [...calls].sort((a, b) => sign * (a[key] - b[key]));
}

export function histogram(calls: Call[], bins = 20) {
  const result = Array.from({ length: bins }, (_, i) => ({ score: ((i + 0.5) / bins).toFixed(2), bonaFide: 0, synthetic: 0 }));
  for (const call of calls) {
    const bin = result[Math.min(bins - 1, Math.floor(call.score * bins))];
    if (call.label === 'synthetic') bin.synthetic++;
    else bin.bonaFide++;
  }
  return result;
}

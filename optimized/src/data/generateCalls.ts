import type { Call, Channel } from './types';

export const CHANNELS: Channel[] = ['Clean', 'G.711', 'GSM', 'VoIP'];

const START = Date.UTC(2026, 8, 1, 6);
const SCORE_SPREAD: Record<Channel, number> = { Clean: 0.1, 'G.711': 0.14, GSM: 0.18, VoIP: 0.15 };

// Mulberry32: the same seed always gives the same calls, so both versions are measured on equal data.
function createRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateCalls(count: number, seed = 2604): Call[] {
  const random = createRandom(seed);
  const normal = (mean: number, deviation: number) =>
    mean + deviation * Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());

  return Array.from({ length: count }, (_, index) => {
    const synthetic = random() < 0.35;
    const channel = CHANNELS[Math.floor(random() * CHANNELS.length)];
    const score = normal(synthetic ? 0.72 : 0.28, SCORE_SPREAD[channel]);
    return {
      id: index + 1,
      phone: `+7 70${Math.floor(random() * 10)} ${String(Math.floor(random() * 1e7)).padStart(7, '0')}`,
      startedAt: START + index * 600_000 + Math.floor(random() * 500_000),
      duration: Math.round(20 + random() * 580),
      channel,
      centroid: Math.round(normal(synthetic ? 1850 : 1620, 210)),
      rolloff: Math.round(normal(synthetic ? 3150 : 2900, 260)),
      flatness: Math.max(0.01, normal(synthetic ? 0.31 : 0.24, 0.05)),
      lfcc: Array.from({ length: 20 }, (_, k) => normal(synthetic ? 1.5 : 0, 6) / (1 + k * 0.35)),
      score: Math.min(0.999, Math.max(0.001, score)),
      label: synthetic ? 'synthetic' : 'bona fide',
    };
  });
}

export const calls = generateCalls(5000);

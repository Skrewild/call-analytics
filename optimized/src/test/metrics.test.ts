import { describe, expect, it } from 'vitest';
import { generateCalls } from '../data/generateCalls';
import type { Call } from '../data/types';
import { equalErrorRate, errorRates, filterCalls, sortCalls } from '../lib/metrics';

const call = (score: number, label: Call['label']) => ({ ...generateCalls(1)[0], score, label });
const sample = [call(0.1, 'bona fide'), call(0.3, 'bona fide'), call(0.6, 'bona fide'), call(0.4, 'synthetic'), call(0.8, 'synthetic'), call(0.9, 'synthetic')];

describe('metrics', () => {
  it('counts false alarms and misses', () => {
    const rates = errorRates(sample, 0.5);
    expect(rates.falseAlarmRate).toBeCloseTo(1 / 3);
    expect(rates.missRate).toBeCloseTo(1 / 3);
  });

  it('finds the equal error rate', () => {
    expect(equalErrorRate(sample).rate).toBeCloseTo(1 / 3);
  });

  it('generates the same calls for the same seed', () => {
    expect(generateCalls(50)).toEqual(generateCalls(50));
  });

  it('filters by phone, channel and decision', () => {
    const calls = generateCalls(500);
    const found = filterCalls(calls, { search: calls[7].phone, channel: 'all', decision: 'all' }, 0.5);
    expect(found).toContain(calls[7]);
    const gsm = filterCalls(calls, { search: '', channel: 'GSM', decision: 'synthetic' }, 0.5);
    expect(gsm.length).toBeGreaterThan(0);
    expect(gsm.every(({ channel, score }) => channel === 'GSM' && score >= 0.5)).toBe(true);
  });

  it('sorts without changing the source array', () => {
    const calls = generateCalls(100);
    const sorted = sortCalls(calls, { key: 'score', direction: 'desc' });
    expect(sorted[0].score).toBe(Math.max(...calls.map(({ score }) => score)));
    expect(calls[0].id).toBe(1);
  });
});

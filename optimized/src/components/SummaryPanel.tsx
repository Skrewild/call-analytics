import { memo } from 'react';
import { formatPercent } from '../lib/format';

export interface Summary {
  falseAlarmRate: number;
  missRate: number;
  eer: { rate: number; threshold: number };
  shown: number;
  total: number;
  flagged: number;
}

export const SummaryPanel = memo(function SummaryPanel({ summary }: { summary: Summary }) {
  const items = [
    ['Calls shown', `${summary.shown} of ${summary.total}`],
    ['False alarm rate', formatPercent(summary.falseAlarmRate)],
    ['Miss rate', formatPercent(summary.missRate)],
    ['EER', `${formatPercent(summary.eer.rate)} at ${summary.eer.threshold.toFixed(2)}`],
    ['Flagged', String(summary.flagged)],
  ];
  return (
    <dl className="summary">
      {items.map(([name, value]) => (
        <div key={name}>
          <dt>{name}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
});

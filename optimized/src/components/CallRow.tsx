import { memo } from 'react';
import type { Call } from '../data/types';
import { formatDate, formatDuration } from '../lib/format';
import { decide } from '../lib/metrics';

interface Props {
  call: Call;
  rowIndex: number;
  threshold: number;
  selected: boolean;
  flagged: boolean;
  onSelect: (id: number) => void;
  onToggleFlag: (id: number) => void;
}

export const CallRow = memo(function CallRow({ call, rowIndex, threshold, selected, flagged, onSelect, onToggleFlag }: Props) {
  const decision = decide(call.score, threshold);
  return (
    <div className={selected ? 'row row--selected' : 'row'} role="row" aria-rowindex={rowIndex} onClick={() => onSelect(call.id)}>
      <span role="cell">{call.id}</span>
      <span role="cell">{call.phone}</span>
      <span role="cell">{formatDate(call.startedAt)}</span>
      <span role="cell">{formatDuration(call.duration)}</span>
      <span role="cell">{call.channel}</span>
      <span role="cell">{call.centroid}</span>
      <span role="cell">{call.rolloff}</span>
      <span role="cell">{call.flatness.toFixed(3)}</span>
      <span role="cell">{call.score.toFixed(3)}</span>
      <span role="cell" className={decision === 'synthetic' ? 'synthetic' : undefined}>{decision}</span>
      <span role="cell">
        <input
          type="checkbox"
          aria-label={`Flag call ${call.id}`}
          checked={flagged}
          onClick={(event) => event.stopPropagation()}
          onChange={() => onToggleFlag(call.id)}
        />
      </span>
    </div>
  );
});

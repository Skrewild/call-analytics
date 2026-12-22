import type { Call } from '../data/types';
import { formatDate } from '../lib/format';
import { LfccChart } from './LfccChart';

export function CallDetails({ call }: { call: Call | undefined }) {
  return (
    <aside className="details">
      {call ? (
        <>
          <h2>Call {call.id}</h2>
          <p>{call.phone}, {formatDate(call.startedAt)}</p>
          <p>Score {call.score.toFixed(3)}, true label: {call.label}</p>
          <h3>Mean LFCC</h3>
          <LfccChart values={call.lfcc} />
        </>
      ) : (
        <p>Select a call to see its features.</p>
      )}
    </aside>
  );
}

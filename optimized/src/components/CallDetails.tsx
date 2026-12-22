import { lazy, memo, Suspense } from 'react';
import type { Call } from '../data/types';
import { formatDate } from '../lib/format';

const LfccChart = lazy(() => import('./LfccChart'));

export const CallDetails = memo(function CallDetails({ call }: { call: Call | undefined }) {
  return (
    <aside className="details">
      {call ? (
        <>
          <h2>Call {call.id}</h2>
          <p>{call.phone}, {formatDate(call.startedAt)}</p>
          <p>Score {call.score.toFixed(3)}, true label: {call.label}</p>
          <h3>Mean LFCC</h3>
          <Suspense fallback={<div className="chart-placeholder">Loading chart...</div>}>
            <LfccChart values={call.lfcc} />
          </Suspense>
        </>
      ) : (
        <p>Select a call to see its features.</p>
      )}
    </aside>
  );
});

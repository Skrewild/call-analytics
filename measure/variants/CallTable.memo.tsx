import { memo } from 'react';
import type { Call, Sort, SortKey } from '../data/types';
import { CallRow } from './CallRow';
import { TableHeader } from './TableHeader';

interface Props {
  calls: Call[];
  threshold: number;
  sort: Sort;
  selectedId: number | null;
  flagged: Set<number>;
  onSort: (key: SortKey) => void;
  onSelect: (id: number) => void;
  onToggleFlag: (id: number) => void;
}

export const CallTable = memo(function CallTable(props: Props) {
  const { calls, threshold, sort, selectedId, flagged, onSort, onSelect, onToggleFlag } = props;
  return (
    <div className="table" role="table" aria-label="Calls">
      <TableHeader sort={sort} onSort={onSort} />
      <div className="table__body" role="rowgroup">
        {calls.map((call, index) => (
          <CallRow
            key={call.id}
            call={call}
            rowIndex={index + 2}
            threshold={threshold}
            selected={call.id === selectedId}
            flagged={flagged.has(call.id)}
            onSelect={onSelect}
            onToggleFlag={onToggleFlag}
          />
        ))}
      </div>
    </div>
  );
});

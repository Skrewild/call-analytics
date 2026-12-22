import { memo } from 'react';
import { List, type RowComponentProps } from 'react-window';
import type { Call, Sort, SortKey } from '../data/types';
import { CallRow } from './CallRow';
import { TableHeader } from './TableHeader';

const ROW_HEIGHT = 34;

interface RowData {
  calls: Call[];
  threshold: number;
  selectedId: number | null;
  flagged: Set<number>;
  onSelect: (id: number) => void;
  onToggleFlag: (id: number) => void;
}

interface Props extends RowData {
  sort: Sort;
  onSort: (key: SortKey) => void;
}

function VirtualRow({ index, style, calls, threshold, selectedId, flagged, onSelect, onToggleFlag }: RowComponentProps<RowData>) {
  const call = calls[index];
  return (
    <div style={style} role="presentation">
      <CallRow
        call={call}
        rowIndex={index + 2}
        threshold={threshold}
        selected={call.id === selectedId}
        flagged={flagged.has(call.id)}
        onSelect={onSelect}
        onToggleFlag={onToggleFlag}
      />
    </div>
  );
}

export const CallTable = memo(function CallTable({ sort, onSort, ...rowProps }: Props) {
  return (
    <div className="table" role="table" aria-label="Calls" aria-rowcount={rowProps.calls.length + 1}>
      <TableHeader sort={sort} onSort={onSort} />
      <List
        className="table__body"
        role="rowgroup"
        rowComponent={VirtualRow}
        rowCount={rowProps.calls.length}
        rowHeight={ROW_HEIGHT}
        rowProps={rowProps}
        overscanCount={5}
      />
    </div>
  );
});

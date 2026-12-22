import { List, type RowComponentProps } from 'react-window';
import type { Call, Sort, SortKey } from '../data/types';
import { CallRow } from './CallRow';
import { TableHeader } from './TableHeader';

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

function VirtualRow({ index, style, calls, selectedId, flagged, ...rest }: RowComponentProps<RowData>) {
  const call = calls[index];
  return (
    <div style={style}>
      <CallRow
        call={call}
        threshold={rest.threshold}
        selected={call.id === selectedId}
        flagged={flagged.has(call.id)}
        onSelect={rest.onSelect}
        onToggleFlag={rest.onToggleFlag}
      />
    </div>
  );
}

export function CallTable({ sort, onSort, ...rowProps }: Props) {
  return (
    <div className="table" role="table" aria-label="Calls">
      <TableHeader sort={sort} onSort={onSort} />
      <List
        className="table__body"
        rowComponent={VirtualRow}
        rowCount={rowProps.calls.length}
        rowHeight={34}
        rowProps={rowProps}
        overscanCount={5}
      />
    </div>
  );
}

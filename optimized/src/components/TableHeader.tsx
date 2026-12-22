import { memo } from 'react';
import type { Sort, SortKey } from '../data/types';

const COLUMNS: { title: string; key?: SortKey }[] = [
  { title: 'ID', key: 'id' },
  { title: 'Phone' },
  { title: 'Started', key: 'startedAt' },
  { title: 'Length', key: 'duration' },
  { title: 'Channel' },
  { title: 'Centroid', key: 'centroid' },
  { title: 'Rolloff', key: 'rolloff' },
  { title: 'Flatness', key: 'flatness' },
  { title: 'Score', key: 'score' },
  { title: 'Decision' },
  { title: 'Flag' },
];

export const TableHeader = memo(function TableHeader({ sort, onSort }: { sort: Sort; onSort: (key: SortKey) => void }) {
  return (
    <div className="row row--head" role="row">
      {COLUMNS.map(({ title, key }) => (
        <span
          key={title}
          role="columnheader"
          aria-sort={key && sort.key === key ? (sort.direction === 'asc' ? 'ascending' : 'descending') : undefined}
        >
          {key ? (
            <button onClick={() => onSort(key)}>
              {title}
              {sort.key === key && (sort.direction === 'asc' ? ' ↑' : ' ↓')}
            </button>
          ) : (
            title
          )}
        </span>
      ))}
    </div>
  );
});

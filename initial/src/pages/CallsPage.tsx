import { useState } from 'react';
import { CallDetails } from '../components/CallDetails';
import { CallTable } from '../components/CallTable';
import { FilterBar } from '../components/FilterBar';
import { SummaryPanel } from '../components/SummaryPanel';
import { calls } from '../data/generateCalls';
import type { Filters, Sort, SortKey } from '../data/types';
import { exportCalls } from '../lib/exportCalls';
import { equalErrorRate, errorRates, filterCalls, sortCalls } from '../lib/metrics';

export function CallsPage() {
  const [filters, setFilters] = useState<Filters>({ search: '', channel: 'all', decision: 'all' });
  const [threshold, setThreshold] = useState(0.5);
  const [sort, setSort] = useState<Sort>({ key: 'id', direction: 'asc' });
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [flagged, setFlagged] = useState<Set<number>>(new Set());

  const visibleCalls = sortCalls(filterCalls(calls, filters, threshold), sort);
  const summary = {
    ...errorRates(calls, threshold),
    eer: equalErrorRate(calls),
    shown: visibleCalls.length,
    total: calls.length,
    flagged: flagged.size,
  };
  const selectedCall = calls.find((call) => call.id === selectedId);

  const toggleFlag = (id: number) => {
    const next = new Set(flagged);
    if (!next.delete(id)) next.add(id);
    setFlagged(next);
  };

  const changeSort = (key: SortKey) =>
    setSort({ key, direction: sort.key === key && sort.direction === 'asc' ? 'desc' : 'asc' });

  return (
    <>
      <SummaryPanel summary={summary} />
      <FilterBar
        filters={filters}
        threshold={threshold}
        onFiltersChange={(next) => setFilters(next)}
        onThresholdChange={(next) => setThreshold(next)}
        onExport={() => exportCalls(visibleCalls, threshold)}
      />
      <div className="workspace">
        <CallTable
          calls={visibleCalls}
          threshold={threshold}
          sort={sort}
          selectedId={selectedId}
          flagged={flagged}
          onSort={changeSort}
          onSelect={(id) => setSelectedId(id)}
          onToggleFlag={toggleFlag}
        />
        <CallDetails call={selectedCall} />
      </div>
    </>
  );
}

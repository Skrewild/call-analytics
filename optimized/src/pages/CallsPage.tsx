import { useCallback, useMemo, useState } from 'react';
import { CallDetails } from '../components/CallDetails';
import { CallTable } from '../components/CallTable';
import { FilterBar } from '../components/FilterBar';
import { SummaryPanel } from '../components/SummaryPanel';
import { calls } from '../data/generateCalls';
import type { Filters, Sort, SortKey } from '../data/types';
import { equalErrorRate, errorRates, filterCalls, sortCalls } from '../lib/metrics';

export function CallsPage() {
  const [filters, setFilters] = useState<Filters>({ search: '', channel: 'all', decision: 'all' });
  const [threshold, setThreshold] = useState(0.5);
  const [sort, setSort] = useState<Sort>({ key: 'id', direction: 'asc' });
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [flagged, setFlagged] = useState<Set<number>>(new Set());

  const filteredCalls = useMemo(() => filterCalls(calls, filters, threshold), [filters, threshold]);
  const visibleCalls = useMemo(() => sortCalls(filteredCalls, sort), [filteredCalls, sort]);
  const eer = useMemo(() => equalErrorRate(calls), []);
  const rates = useMemo(() => errorRates(calls, threshold), [threshold]);
  const summary = useMemo(
    () => ({ ...rates, eer, shown: visibleCalls.length, total: calls.length, flagged: flagged.size }),
    [rates, eer, visibleCalls.length, flagged.size],
  );
  const selectedCall = useMemo(() => calls.find((call) => call.id === selectedId), [selectedId]);

  const toggleFlag = useCallback((id: number) => {
    setFlagged((current) => {
      const next = new Set(current);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  }, []);

  const changeSort = useCallback((key: SortKey) => {
    setSort((current) => ({ key, direction: current.key === key && current.direction === 'asc' ? 'desc' : 'asc' }));
  }, []);

  const exportVisible = useCallback(async () => {
    const { exportCalls } = await import('../lib/exportCalls');
    await exportCalls(visibleCalls, threshold);
  }, [visibleCalls, threshold]);

  return (
    <>
      <SummaryPanel summary={summary} />
      <FilterBar
        filters={filters}
        threshold={threshold}
        onFiltersChange={setFilters}
        onThresholdChange={setThreshold}
        onExport={exportVisible}
      />
      <div className="workspace">
        <CallTable
          calls={visibleCalls}
          threshold={threshold}
          sort={sort}
          selectedId={selectedId}
          flagged={flagged}
          onSort={changeSort}
          onSelect={setSelectedId}
          onToggleFlag={toggleFlag}
        />
        <CallDetails call={selectedCall} />
      </div>
    </>
  );
}

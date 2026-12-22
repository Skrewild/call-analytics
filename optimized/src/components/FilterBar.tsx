import { memo } from 'react';
import { CHANNELS } from '../data/generateCalls';
import type { Filters } from '../data/types';

interface Props {
  filters: Filters;
  threshold: number;
  onFiltersChange: (filters: Filters) => void;
  onThresholdChange: (threshold: number) => void;
  onExport: () => void;
}

export const FilterBar = memo(function FilterBar({ filters, threshold, onFiltersChange, onThresholdChange, onExport }: Props) {
  return (
    <div className="filters">
      <label>
        Phone
        <input
          type="search"
          value={filters.search}
          placeholder="+7 70..."
          onChange={(event) => onFiltersChange({ ...filters, search: event.target.value })}
        />
      </label>
      <label>
        Channel
        <select
          value={filters.channel}
          onChange={(event) => onFiltersChange({ ...filters, channel: event.target.value as Filters['channel'] })}
        >
          <option value="all">All</option>
          {CHANNELS.map((channel) => (
            <option key={channel}>{channel}</option>
          ))}
        </select>
      </label>
      <label>
        Decision
        <select
          value={filters.decision}
          onChange={(event) => onFiltersChange({ ...filters, decision: event.target.value as Filters['decision'] })}
        >
          <option value="all">All</option>
          <option>bona fide</option>
          <option>synthetic</option>
        </select>
      </label>
      <label>
        Threshold {threshold.toFixed(2)}
        <input
          type="range"
          min="0.05"
          max="0.95"
          step="0.01"
          value={threshold}
          onChange={(event) => onThresholdChange(Number(event.target.value))}
        />
      </label>
      <button onClick={onExport}>Export to Excel</button>
    </div>
  );
});

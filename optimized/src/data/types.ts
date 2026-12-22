export type Channel = 'Clean' | 'G.711' | 'GSM' | 'VoIP';
export type Label = 'bona fide' | 'synthetic';

export interface Call {
  id: number;
  phone: string;
  startedAt: number;
  duration: number;
  channel: Channel;
  centroid: number;
  rolloff: number;
  flatness: number;
  lfcc: number[];
  score: number;
  label: Label;
}

export type SortKey = 'id' | 'startedAt' | 'duration' | 'centroid' | 'rolloff' | 'flatness' | 'score';

export interface Sort {
  key: SortKey;
  direction: 'asc' | 'desc';
}

export interface Filters {
  search: string;
  channel: Channel | 'all';
  decision: Label | 'all';
}

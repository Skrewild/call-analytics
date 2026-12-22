const dateFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Asia/Almaty' });

export function formatDate(timestamp: number) {
  return dateFormat.format(timestamp);
}

export function formatDuration(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

export function formatPercent(value: number) {
  return `${(value * 100).toFixed(1)}%`;
}

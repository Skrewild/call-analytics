import { useEffect, useState } from 'react';
import { formatDuration } from '../lib/format';

export function SessionTimer() {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  return <span className="timer">Session {formatDuration(seconds)}</span>;
}

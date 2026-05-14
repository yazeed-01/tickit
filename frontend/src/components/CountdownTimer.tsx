import { useEffect, useState } from 'react';

export function CountdownTimer({ to }: { to: string | Date }) {
  const target = new Date(to).getTime();
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const diff = target - now;
  if (diff <= 0) {
    return <span className="text-rose-600 font-medium">Event has started</span>;
  }
  const d = Math.floor(diff / (24 * 60 * 60 * 1000));
  const h = Math.floor((diff / (60 * 60 * 1000)) % 24);
  const m = Math.floor((diff / (60 * 1000)) % 60);
  const s = Math.floor((diff / 1000) % 60);
  return (
    <div className="flex gap-2 text-sm font-mono">
      {d > 0 && <span className="bg-brand-50 text-brand-700 px-2 py-1 rounded">{d}d</span>}
      <span className="bg-brand-50 text-brand-700 px-2 py-1 rounded">{h}h</span>
      <span className="bg-brand-50 text-brand-700 px-2 py-1 rounded">{m}m</span>
      <span className="bg-brand-50 text-brand-700 px-2 py-1 rounded">{s}s</span>
    </div>
  );
}

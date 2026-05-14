import clsx, { type ClassValue } from 'clsx';

export function cn(...classes: ClassValue[]): string {
  return clsx(...classes);
}

export function formatDate(date: string | Date, withTime = true): string {
  const d = new Date(date);
  return withTime
    ? d.toLocaleString(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
      })
    : d.toLocaleDateString(undefined, { dateStyle: 'medium' });
}

// Editorial badge palette — restrained, single-hue tints
export function categoryColor(c: string): string {
  switch (c) {
    case 'EDUCATIONAL':
      return 'bg-sky-50 text-sky-800 border border-sky-100';
    case 'SOCIAL':
      return 'bg-rose-50 text-rose-800 border border-rose-100';
    case 'SPORTS':
      return 'bg-accent-50 text-accent-800 border border-accent-100';
    case 'CULTURAL':
      return 'bg-amber-50 text-amber-800 border border-amber-100';
    case 'TECHNICAL':
      return 'bg-violet-50 text-violet-800 border border-violet-100';
    default:
      return 'bg-paper-100 text-ink-700 border border-line';
  }
}

export function statusColor(s: string): string {
  switch (s) {
    case 'OPEN':
      return 'bg-accent-50 text-accent-800 border border-accent-100';
    case 'CLOSED':
      return 'bg-amber-50 text-amber-800 border border-amber-100';
    case 'COMPLETED':
      return 'bg-paper-100 text-ink-700 border border-line';
    case 'EXPIRED':
      return 'bg-rose-50 text-rose-800 border border-rose-100';
    case 'RESERVED':
      return 'bg-ink-900 text-paper';
    case 'ATTENDED':
      return 'bg-accent-50 text-accent-800 border border-accent-100';
    case 'CANCELLED':
      return 'bg-rose-50 text-rose-800 border border-rose-100';
    case 'ABSENT':
      return 'bg-orange-50 text-orange-800 border border-orange-100';
    default:
      return 'bg-paper-100 text-ink-700 border border-line';
  }
}

export function eventTypeLabel(t: string): string {
  switch (t) {
    case 'WORKSHOP':
      return 'Workshop';
    case 'SEMINAR':
      return 'Seminar';
    case 'CLUB_SOCIAL':
      return 'Club Social';
    case 'SPORTS_ACTIVITY':
      return 'Sports Activity';
    default:
      return t;
  }
}

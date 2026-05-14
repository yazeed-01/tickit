import { Link } from 'react-router-dom';
import { Calendar, MapPin, ArrowUpRight, Star } from 'lucide-react';
import type { EventItem } from '../types';
import { formatDate, categoryColor, eventTypeLabel } from '../lib/utils';

export function EventCard({ event }: { event: EventItem }) {
  const soldOut = event.seatsLeft <= 0;
  const filled = ((event.capacity - event.seatsLeft) / event.capacity) * 100;

  return (
    <Link
      to={`/events/${event.id}`}
      className="group card card-hover overflow-hidden flex flex-col"
    >
      <div className="relative aspect-[4/5] bg-paper-100 overflow-hidden">
        {event.imageUrl ? (
          <img
            src={event.imageUrl}
            alt={event.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center font-serif text-7xl text-ink-300 italic">
            {event.title.charAt(0)}
          </div>
        )}
        <div className="absolute inset-x-3 top-3 flex flex-wrap items-start justify-between gap-2">
          <span className={`badge ${categoryColor(event.category)}`}>
            {event.category}
          </span>
          {event.avgRating ? (
            <span className="badge bg-white/95 text-ink-900 backdrop-blur">
              <Star className="w-3 h-3 fill-current text-amber-500" />
              {event.avgRating.toFixed(1)}
            </span>
          ) : null}
        </div>
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/30 to-transparent" />
        <span className="absolute right-3 bottom-3 flex h-9 w-9 items-center justify-center rounded-full bg-white text-ink-900 shadow-soft opacity-0 group-hover:opacity-100 transition-opacity">
          <ArrowUpRight className="w-4 h-4" />
        </span>
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <p className="eyebrow text-[10px]">{eventTypeLabel(event.type)}</p>
        <h3 className="mt-2 font-serif text-2xl text-ink-900 leading-tight line-clamp-2 min-h-[3.5rem]">
          {event.title}
        </h3>
        <div className="mt-4 space-y-1.5 text-xs text-ink-500">
          <div className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5" /> {formatDate(event.date)}
          </div>
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5" />
            <span className="truncate">{event.location}</span>
          </div>
        </div>

        {/* fill bar */}
        <div className="mt-5 pt-4 border-t border-line/70">
          <div className="flex items-center justify-between text-xs">
            <span className={soldOut ? 'text-rose-600 font-medium' : 'text-ink-700 font-medium'}>
              {soldOut ? 'Sold out' : `${event.seatsLeft} of ${event.capacity} left`}
            </span>
            <span className="text-ink-400 font-mono">{filled.toFixed(0)}%</span>
          </div>
          <div className="mt-1.5 h-[3px] w-full bg-paper-100 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-500 ${
                soldOut ? 'bg-rose-500' : 'bg-ink-900'
              }`}
              style={{ width: `${Math.min(100, filled)}%` }}
            />
          </div>
        </div>
      </div>
    </Link>
  );
}

import { X, Download, Calendar, MapPin, Ticket as TicketIcon, User } from 'lucide-react';
import { formatDate, statusColor, categoryColor, eventTypeLabel } from '../lib/utils';
import { useAuthStore } from '../store/auth';
import type { Reservation } from '../types';

export function QRTicketModal({
  reservation,
  onClose,
}: {
  reservation: Reservation;
  onClose: () => void;
}) {
  const user = useAuthStore((s) => s.user);
  const event = reservation.event;

  function download() {
    if (!reservation.qrCode) return;
    const a = document.createElement('a');
    a.href = reservation.qrCode;
    a.download = `campus-ticket-${reservation.id}.png`;
    a.click();
  }

  const shortCode = reservation.id.slice(-8).toUpperCase();
  const eventDate = event?.date ? new Date(event.date) : null;

  return (
    <div
      className="fixed inset-0 z-50 bg-ink-900/70 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in"
      onClick={onClose}
    >
      <div className="w-full max-w-md relative" onClick={(e) => e.stopPropagation()}>
        <button
          onClick={onClose}
          className="absolute -top-3 -right-3 z-10 p-2 bg-white shadow-lift hover:bg-paper-50 rounded-full ring-1 ring-line"
          aria-label="Close"
        >
          <X className="w-4 h-4 text-ink-900" />
        </button>

        {/* Ticket */}
        <div className="bg-white rounded-3xl shadow-lift overflow-hidden">
          {/* Header */}
          <div className="relative h-48 bg-gradient-to-br from-ink-900 via-ink-800 to-accent-800">
            {event?.imageUrl && (
              <img
                src={event.imageUrl}
                alt={event.title}
                className="absolute inset-0 w-full h-full object-cover opacity-35"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-black/10 to-transparent" />
            <div className="relative h-full flex flex-col justify-between p-6 text-white">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] opacity-90">
                  <TicketIcon className="w-3.5 h-3.5" /> Campus · Events
                </span>
                <span className={`badge ${statusColor(reservation.status)} bg-white/95`}>
                  {reservation.status}
                </span>
              </div>
              <div>
                {event && (
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    <span className={`badge ${categoryColor(event.category)} bg-white/95`}>
                      {event.category}
                    </span>
                    <span className="badge bg-white/20 text-white border border-white/30">
                      {eventTypeLabel(event.type)}
                    </span>
                  </div>
                )}
                <h2 className="font-serif text-2xl leading-tight line-clamp-2 drop-shadow">
                  {event?.title ?? 'Your Ticket'}
                </h2>
              </div>
            </div>
          </div>

          {/* Detail strip */}
          <div className="px-6 py-5 grid grid-cols-2 gap-4 text-sm bg-paper-50">
            {eventDate && (
              <Detail
                icon={<Calendar className="w-4 h-4" />}
                label="When"
                value={
                  <>
                    <div>{eventDate.toLocaleDateString(undefined, { dateStyle: 'medium' })}</div>
                    <div className="text-ink-500 text-xs">
                      {eventDate.toLocaleTimeString(undefined, { timeStyle: 'short' })}
                    </div>
                  </>
                }
              />
            )}
            {event?.location && (
              <Detail
                icon={<MapPin className="w-4 h-4" />}
                label="Where"
                value={event.location}
              />
            )}
            {user && (
              <Detail
                icon={<User className="w-4 h-4" />}
                label="Holder"
                value={user.name}
              />
            )}
            <Detail
              icon={<TicketIcon className="w-4 h-4" />}
              label="Ticket #"
              value={<span className="font-mono">{shortCode}</span>}
            />
          </div>

          {/* Perforated divider — punches holes in the side */}
          <div className="relative h-6 bg-white">
            <div className="absolute left-0 top-1/2 -translate-y-1/2 -ml-3 w-6 h-6 rounded-full bg-ink-900/70" />
            <div className="absolute right-0 top-1/2 -translate-y-1/2 -mr-3 w-6 h-6 rounded-full bg-ink-900/70" />
            <div className="absolute inset-x-6 top-1/2 -translate-y-1/2 border-t border-dashed border-line" />
          </div>

          {/* QR */}
          <div className="px-8 pb-8 pt-3 text-center">
            {reservation.qrCode ? (
              <>
                <p className="eyebrow">Scan at entrance</p>
                <div className="mt-4 inline-block p-4 rounded-2xl bg-white ring-1 ring-line">
                  <img
                    src={reservation.qrCode}
                    alt="QR ticket code"
                    className="w-56 h-56"
                    draggable={false}
                  />
                </div>
                <p className="mt-3 text-xs text-ink-400">
                  Show this code to the organizer to check in.
                </p>
                <button onClick={download} className="btn-primary w-full mt-5">
                  <Download className="w-4 h-4" /> Download ticket
                </button>
              </>
            ) : (
              <p className="text-sm text-ink-500 py-8">QR code not available.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Detail({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="flex gap-2">
      <span className="mt-0.5 text-accent-700">{icon}</span>
      <div className="min-w-0">
        <div className="text-[10px] uppercase tracking-[0.16em] text-ink-400 font-semibold">
          {label}
        </div>
        <div className="text-ink-900 font-medium truncate">{value}</div>
      </div>
    </div>
  );
}

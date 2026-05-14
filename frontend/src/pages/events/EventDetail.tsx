import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import {
  Calendar,
  MapPin,
  Users,
  Building2,
  Star,
  CalendarPlus,
  Clock,
  Ticket,
  UserPlus,
  XCircle,
  ArrowLeft,
  ArrowRight,
} from 'lucide-react';
import { createEvent as createICS } from 'ics';
import { api, apiErrorMessage } from '../../lib/api';
import { useAuthStore } from '../../store/auth';
import { useSocket } from '../../hooks/useSocket';
import { PageLoading } from '../../components/Loading';
import { EventMap } from '../../components/EventMap';
import { StarRating } from '../../components/StarRating';
import { CountdownTimer } from '../../components/CountdownTimer';
import { QRTicketModal } from '../../components/QRTicketModal';
import { categoryColor, statusColor, formatDate, eventTypeLabel, cn } from '../../lib/utils';
import type { EventItem, Reservation, WaitlistEntry } from '../../types';

export default function EventDetail() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const socket = useSocket();
  const qc = useQueryClient();
  const [seatsLeft, setSeatsLeft] = useState<number | null>(null);
  const [flashClass, setFlashClass] = useState('');
  const [showQR, setShowQR] = useState<Reservation | null>(null);

  const { data: event, isLoading } = useQuery({
    queryKey: ['event', id],
    queryFn: async () => (await api.get<EventItem>(`/events/${id}`)).data,
  });

  const { data: myTickets } = useQuery({
    queryKey: ['tickets'],
    queryFn: async () => (await api.get<Reservation[]>('/tickets/my')).data,
    enabled: !!user,
  });
  const { data: myWaitlists } = useQuery({
    queryKey: ['waitlist-my'],
    queryFn: async () => (await api.get<WaitlistEntry[]>('/waitlist/my')).data,
    enabled: !!user,
  });

  const myReservation = myTickets?.find((t) => t.eventId === id && t.status === 'RESERVED');
  const myWaitlist = myWaitlists?.find((w) => w.eventId === id);

  useEffect(() => {
    if (event) setSeatsLeft(event.seatsLeft);
  }, [event]);

  useEffect(() => {
    if (!socket || !id) return;
    socket.emit('join-event', { eventId: id });
    function onSeatUpdate(payload: { eventId: string; seatsLeft: number }) {
      if (payload.eventId !== id) return;
      setSeatsLeft((prev) => {
        if (prev !== null && payload.seatsLeft !== prev) {
          setFlashClass(payload.seatsLeft > prev ? 'text-accent-700' : 'text-rose-600');
          setTimeout(() => setFlashClass(''), 800);
        }
        return payload.seatsLeft;
      });
    }
    socket.on('seat-update', onSeatUpdate);
    return () => {
      socket.off('seat-update', onSeatUpdate);
      socket.emit('leave-event', { eventId: id });
    };
  }, [socket, id]);

  const reserve = useMutation({
    mutationFn: () => api.post<Reservation>(`/tickets/reserve/${id}`),
    onSuccess: (res) => {
      toast.success('Ticket reserved');
      qc.invalidateQueries({ queryKey: ['tickets'] });
      qc.invalidateQueries({ queryKey: ['event', id] });
      setShowQR(res.data);
    },
    onError: (err) => toast.error(apiErrorMessage(err)),
  });

  const cancel = useMutation({
    mutationFn: () => api.delete(`/tickets/${myReservation?.id}`),
    onSuccess: () => {
      toast.success('Reservation cancelled');
      qc.invalidateQueries({ queryKey: ['tickets'] });
      qc.invalidateQueries({ queryKey: ['event', id] });
    },
    onError: (err) => toast.error(apiErrorMessage(err)),
  });

  const joinWaitlist = useMutation({
    mutationFn: () => api.post(`/waitlist/${id}`),
    onSuccess: () => {
      toast.success('Added to waitlist');
      qc.invalidateQueries({ queryKey: ['waitlist-my'] });
    },
    onError: (err) => toast.error(apiErrorMessage(err)),
  });

  const leaveWaitlist = useMutation({
    mutationFn: () => api.delete(`/waitlist/${id}`),
    onSuccess: () => {
      toast.success('Left waitlist');
      qc.invalidateQueries({ queryKey: ['waitlist-my'] });
    },
    onError: (err) => toast.error(apiErrorMessage(err)),
  });

  function downloadICS() {
    if (!event) return;
    const d = new Date(event.date);
    createICS(
      {
        title: event.title,
        description: event.description,
        location: event.location,
        start: [d.getFullYear(), d.getMonth() + 1, d.getDate(), d.getHours(), d.getMinutes()],
        duration: { hours: 2 },
        geo: event.lat && event.lng ? { lat: event.lat, lon: event.lng } : undefined,
      },
      (err, value) => {
        if (err) {
          toast.error('Could not generate calendar file');
          return;
        }
        const blob = new Blob([value], { type: 'text/calendar' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${event.title}.ics`;
        a.click();
        URL.revokeObjectURL(url);
      },
    );
  }

  if (isLoading) return <PageLoading />;
  if (!event)
    return (
      <div className="container-app py-24 text-center text-ink-500">Event not found</div>
    );

  const isFull = (seatsLeft ?? 0) <= 0;
  const isPast = new Date(event.date) < new Date();
  const isOwnEvent = !!user && user.id === event.organizerId;
  const canReserve = !!user && !isOwnEvent;
  const canReview =
    canReserve &&
    (event.status === 'COMPLETED' || event.status === 'EXPIRED') &&
    myTickets?.some((t) => t.eventId === id && t.status === 'ATTENDED');
  const filledPct = ((event.capacity - (seatsLeft ?? event.seatsLeft)) / event.capacity) * 100;

  return (
    <div className="container-app py-10">
      <button
        onClick={() => navigate(-1)}
        className="btn-link text-ink-500"
      >
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      {/* Hero */}
      <div className="mt-6 relative aspect-[21/9] sm:aspect-[21/8] rounded-3xl overflow-hidden">
        {event.imageUrl ? (
          <img src={event.imageUrl} alt={event.title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-paper-100 via-paper-50 to-accent-50 flex items-center justify-center font-serif text-[12rem] text-ink-200/40 italic">
            {event.title.charAt(0)}
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
        <div className="absolute inset-x-6 bottom-6 flex flex-wrap items-end gap-3">
          <div className="flex flex-wrap gap-2 mr-auto">
            <span className={`badge ${categoryColor(event.category)}`}>{event.category}</span>
            <span className={`badge ${statusColor(event.status)}`}>{event.status}</span>
            <span className="badge bg-white/95 text-ink-900">{eventTypeLabel(event.type)}</span>
          </div>
          {event.avgRating ? (
            <span className="badge bg-white/95 text-ink-900">
              <Star className="w-3 h-3 fill-current text-amber-500" />
              {event.avgRating.toFixed(1)} ({event._count?.reviews ?? 0})
            </span>
          ) : null}
        </div>
      </div>

      {/* Title */}
      <div className="mt-10 grid lg:grid-cols-[1fr_360px] gap-12">
        <div>
          <p className="eyebrow">{event.department}</p>
          <h1 className="display-md mt-3 text-balance">{event.title}</h1>
          {event.organizer && (
            <p className="mt-3 text-sm text-ink-500">
              Organized by{' '}
              <span className="text-ink-900 font-medium">{event.organizer.name}</span>
            </p>
          )}

          <hr className="hr-soft my-8" />

          {/* Description */}
          <div className="prose prose-slate max-w-none">
            <p className="text-ink-700 leading-relaxed whitespace-pre-wrap text-[1.05rem]">
              {event.description}
            </p>
          </div>

          {/* Map */}
          {event.lat && event.lng ? (
            <div className="mt-10">
              <h3 className="font-serif text-2xl flex items-center gap-2">
                <MapPin className="w-5 h-5 text-accent-700" /> Location
              </h3>
              <p className="mt-1 text-sm text-ink-500">{event.location}</p>
              <div className="mt-4">
                <EventMap lat={event.lat} lng={event.lng} location={event.location} />
              </div>
            </div>
          ) : null}

          {/* Reviews */}
          <Reviews eventId={id} canReview={!!canReview} />
        </div>

        {/* Sticky side card */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="card p-6 space-y-5">
            <div>
              <p className="eyebrow">Seats</p>
              <p className="mt-2 font-serif text-5xl text-ink-900">
                <span className={cn('transition-colors duration-300', flashClass)}>
                  {seatsLeft ?? event.seatsLeft}
                </span>
                <span className="text-2xl text-ink-400 ml-2">/ {event.capacity}</span>
              </p>
              <div className="mt-3 h-1 w-full bg-paper-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-ink-900 transition-all duration-500"
                  style={{ width: `${Math.min(100, filledPct)}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-ink-500">
                {isFull ? 'Sold out · join the waitlist' : `${filledPct.toFixed(0)}% filled`}
              </p>
            </div>

            <hr className="hr-soft" />

            <DetailRow icon={<Calendar className="w-4 h-4" />} label="When" value={formatDate(event.date)} />
            <DetailRow icon={<MapPin className="w-4 h-4" />} label="Where" value={event.location} />
            <DetailRow icon={<Building2 className="w-4 h-4" />} label="Dept" value={event.department} />
            <DetailRow
              icon={<Users className="w-4 h-4" />}
              label="Capacity"
              value={`${event.capacity} attendees`}
            />

            {!isPast && (
              <div className="rounded-xl bg-paper-50 border border-line/70 p-3">
                <div className="flex items-center gap-2 text-xs text-ink-500 mb-1.5">
                  <Clock className="w-3.5 h-3.5" /> Starts in
                </div>
                <CountdownTimer to={event.date} />
              </div>
            )}

            {/* CTA */}
            <div className="pt-2 space-y-2">
              {!user ? (
                <Link to="/login" className="btn-primary w-full">
                  Sign in to reserve <ArrowRight className="w-4 h-4" />
                </Link>
              ) : isOwnEvent ? (
                <div className="text-center text-sm text-ink-500 py-3 rounded-xl bg-paper-50 border border-line/60">
                  You organize this event
                </div>
              ) : canReserve ? (
                myReservation ? (
                  <>
                    <button onClick={() => setShowQR(myReservation)} className="btn-primary w-full">
                      <Ticket className="w-4 h-4" /> View QR Ticket
                    </button>
                    <button
                      onClick={() => cancel.mutate()}
                      disabled={cancel.isPending}
                      className="btn-secondary w-full"
                    >
                      <XCircle className="w-4 h-4" /> Cancel reservation
                    </button>
                  </>
                ) : myWaitlist ? (
                  <>
                    <div className="text-center py-3 rounded-xl bg-amber-50 border border-amber-100 text-amber-800">
                      <p className="text-xs uppercase tracking-wide">On waitlist</p>
                      <p className="font-serif text-2xl mt-0.5">#{myWaitlist.position}</p>
                    </div>
                    <button
                      onClick={() => leaveWaitlist.mutate()}
                      disabled={leaveWaitlist.isPending}
                      className="btn-secondary w-full"
                    >
                      Leave waitlist
                    </button>
                  </>
                ) : event.status !== 'OPEN' ? (
                  <div className="text-center text-sm text-ink-500 py-3 rounded-xl bg-paper-50 border border-line/60">
                    Registration is {event.status.toLowerCase()}
                  </div>
                ) : isFull ? (
                  <button
                    onClick={() => joinWaitlist.mutate()}
                    disabled={joinWaitlist.isPending}
                    className="btn-primary w-full"
                  >
                    <UserPlus className="w-4 h-4" /> Join waitlist
                  </button>
                ) : (
                  <button
                    onClick={() => reserve.mutate()}
                    disabled={reserve.isPending}
                    className="btn-primary w-full"
                  >
                    <Ticket className="w-4 h-4" /> Reserve ticket
                  </button>
                )
              ) : null}
              <button onClick={downloadICS} className="btn-secondary w-full">
                <CalendarPlus className="w-4 h-4" /> Add to calendar
              </button>
            </div>
          </div>
        </aside>
      </div>

      {showQR && <QRTicketModal reservation={showQR} onClose={() => setShowQR(null)} />}
    </div>
  );
}

function DetailRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 text-accent-700">{icon}</span>
      <div className="min-w-0 flex-1">
        <p className="text-[10px] uppercase tracking-widest text-ink-400 font-semibold">{label}</p>
        <p className="text-sm text-ink-900 truncate">{value}</p>
      </div>
    </div>
  );
}

function Reviews({ eventId, canReview }: { eventId: string; canReview: boolean }) {
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ['reviews', eventId],
    queryFn: async () =>
      (await api.get<{ reviews: any[]; avgRating: number | null; count: number }>(
        `/reviews/event/${eventId}`,
      )).data,
  });
  const [rating, setRating] = useState(5);
  const { register, handleSubmit, reset } = useForm<{ comment: string }>();
  const submit = useMutation({
    mutationFn: (data: { comment: string }) =>
      api.post(`/reviews/${eventId}`, { rating, comment: data.comment }),
    onSuccess: () => {
      toast.success('Review submitted');
      reset();
      qc.invalidateQueries({ queryKey: ['reviews', eventId] });
      qc.invalidateQueries({ queryKey: ['event', eventId] });
    },
    onError: (err) => toast.error(apiErrorMessage(err)),
  });

  return (
    <div className="mt-12">
      <div className="flex items-end justify-between mb-6">
        <div>
          <p className="eyebrow">Reviews</p>
          <h3 className="font-serif text-3xl mt-2">
            What people are saying{data ? ` (${data.count})` : ''}
          </h3>
        </div>
        {data?.avgRating ? (
          <div className="text-right">
            <p className="font-serif text-3xl text-ink-900">{data.avgRating.toFixed(1)}</p>
            <div className="mt-1">
              <StarRating rating={Math.round(data.avgRating)} readOnly />
            </div>
          </div>
        ) : null}
      </div>

      {canReview && (
        <form
          onSubmit={handleSubmit((d) => submit.mutate(d))}
          className="card p-6 mb-5"
        >
          <div className="flex items-center justify-between flex-wrap gap-3">
            <p className="text-sm text-ink-700">Rate this event</p>
            <StarRating rating={rating} size={22} onChange={setRating} />
          </div>
          <textarea
            {...register('comment')}
            rows={3}
            placeholder="Share your thoughts..."
            className="input mt-3"
          />
          <div className="mt-3 flex justify-end">
            <button type="submit" className="btn-primary" disabled={submit.isPending}>
              Post review <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      )}

      {data && data.reviews.length > 0 ? (
        <ul className="space-y-4">
          {data.reviews.map((r) => (
            <li key={r.id} className="card p-5">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-paper-100 text-ink-700 text-sm font-semibold">
                    {r.user?.name?.charAt(0) ?? '?'}
                  </span>
                  <div>
                    <p className="font-medium text-ink-900">{r.user?.name || 'Student'}</p>
                    <p className="text-xs text-ink-400">{formatDate(r.createdAt, false)}</p>
                  </div>
                </div>
                <StarRating rating={r.rating} readOnly />
              </div>
              {r.comment && <p className="mt-3 text-ink-700 leading-relaxed">{r.comment}</p>}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-ink-500">No reviews yet.</p>
      )}
    </div>
  );
}

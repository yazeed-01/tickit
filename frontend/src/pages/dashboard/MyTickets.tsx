import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { QrCode, Calendar, MapPin, XCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api, apiErrorMessage } from '../../lib/api';
import { PageLoading, EmptyState } from '../../components/Loading';
import { QRTicketModal } from '../../components/QRTicketModal';
import { formatDate, statusColor } from '../../lib/utils';
import type { Reservation } from '../../types';

export default function MyTickets() {
  const [showQR, setShowQR] = useState<Reservation | null>(null);
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['tickets'],
    queryFn: async () => (await api.get<Reservation[]>('/tickets/my')).data,
  });

  const cancel = useMutation({
    mutationFn: (id: string) => api.delete(`/tickets/${id}`),
    onSuccess: () => {
      toast.success('Reservation cancelled');
      qc.invalidateQueries({ queryKey: ['tickets'] });
    },
    onError: (err) => toast.error(apiErrorMessage(err)),
  });

  if (isLoading) return <PageLoading />;

  return (
    <div className="container-app py-12">
      <p className="eyebrow">Dashboard</p>
      <h1 className="font-serif text-display-md text-ink-900 mt-2">My tickets</h1>
      <p className="text-sm text-ink-500 mt-2">All your reservations in one place.</p>

      {!data || data.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="No tickets yet"
            description="Browse events and reserve your first ticket."
          />
          <div className="text-center">
            <Link to="/events" className="btn-primary inline-flex">
              Browse Events
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          {data.map((r) => (
            <div key={r.id} className="card p-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-semibold text-ink-900 line-clamp-1">{r.event?.title}</h3>
                <span className={`badge ${statusColor(r.status)}`}>{r.status}</span>
              </div>
              <div className="mt-3 space-y-1 text-sm text-ink-600">
                {r.event && (
                  <>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5" /> {formatDate(r.event.date)}
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5" /> {r.event.location}
                    </div>
                  </>
                )}
              </div>
              <div className="mt-4 flex gap-2 flex-wrap">
                {r.status === 'RESERVED' && r.qrCode && (
                  <button onClick={() => setShowQR(r)} className="btn-primary">
                    <QrCode className="w-4 h-4" /> View QR
                  </button>
                )}
                {r.status === 'RESERVED' && r.event && new Date(r.event.date) > new Date() && (
                  <button
                    onClick={() => cancel.mutate(r.id)}
                    disabled={cancel.isPending}
                    className="btn-danger"
                  >
                    <XCircle className="w-4 h-4" /> Cancel
                  </button>
                )}
                {r.event && (
                  <Link to={`/events/${r.eventId}`} className="btn-secondary">
                    View event
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {showQR && <QRTicketModal reservation={showQR} onClose={() => setShowQR(null)} />}
    </div>
  );
}

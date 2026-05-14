import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Calendar, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api, apiErrorMessage } from '../../lib/api';
import { PageLoading, EmptyState } from '../../components/Loading';
import { formatDate } from '../../lib/utils';
import type { WaitlistEntry } from '../../types';

export default function MyWaitlist() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['waitlist-my'],
    queryFn: async () => (await api.get<WaitlistEntry[]>('/waitlist/my')).data,
  });
  const leave = useMutation({
    mutationFn: (eventId: string) => api.delete(`/waitlist/${eventId}`),
    onSuccess: () => {
      toast.success('Left waitlist');
      qc.invalidateQueries({ queryKey: ['waitlist-my'] });
    },
    onError: (err) => toast.error(apiErrorMessage(err)),
  });

  if (isLoading) return <PageLoading />;

  return (
    <div className="container-app py-12">
      <p className="eyebrow">Dashboard</p>
      <h1 className="font-serif text-display-md text-ink-900 mt-2">Waitlist</h1>
      <p className="text-sm text-ink-500 mt-2">
        We'll auto-promote you when seats open up.
      </p>

      {!data || data.length === 0 ? (
        <EmptyState title="You're not on any waitlists" />
      ) : (
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          {data.map((w) => (
            <div key={w.id} className="card p-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-semibold text-ink-900 line-clamp-1">{w.event?.title}</h3>
                <span className="badge bg-amber-100 text-amber-700">#{w.position}</span>
              </div>
              <div className="mt-3 space-y-1 text-sm text-ink-600">
                {w.event && (
                  <>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5" /> {formatDate(w.event.date)}
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5" /> {w.event.location}
                    </div>
                  </>
                )}
              </div>
              <div className="mt-4 flex gap-2">
                {w.event && (
                  <Link to={`/events/${w.eventId}`} className="btn-secondary">
                    View event
                  </Link>
                )}
                <button
                  onClick={() => leave.mutate(w.eventId)}
                  disabled={leave.isPending}
                  className="btn-danger"
                >
                  Leave waitlist
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

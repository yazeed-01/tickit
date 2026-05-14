import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Plus, Edit, Trash2, Users, BarChart3, CheckCircle, XCircle } from 'lucide-react';
import { api, apiErrorMessage } from '../../lib/api';
import { PageLoading, EmptyState } from '../../components/Loading';
import { formatDate, statusColor } from '../../lib/utils';
import type { EventItem } from '../../types';

export default function OrganizerEvents() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['organizer-events'],
    queryFn: async () => (await api.get<EventItem[]>('/events/mine')).data,
  });

  const remove = useMutation({
    mutationFn: (id: string) => api.delete(`/events/${id}`),
    onSuccess: () => {
      toast.success('Event deleted');
      qc.invalidateQueries({ queryKey: ['organizer-events'] });
    },
    onError: (err) => toast.error(apiErrorMessage(err)),
  });

  const close = useMutation({
    mutationFn: (id: string) => api.patch(`/events/${id}/close`),
    onSuccess: () => {
      toast.success('Registration closed');
      qc.invalidateQueries({ queryKey: ['organizer-events'] });
    },
    onError: (err) => toast.error(apiErrorMessage(err)),
  });

  const complete = useMutation({
    mutationFn: (id: string) => api.patch(`/events/${id}/complete`),
    onSuccess: () => {
      toast.success('Event marked completed');
      qc.invalidateQueries({ queryKey: ['organizer-events'] });
    },
    onError: (err) => toast.error(apiErrorMessage(err)),
  });

  if (isLoading) return <PageLoading />;

  return (
    <div className="container-app py-12">
      <div className="flex items-end justify-between gap-3 flex-wrap">
        <div>
          <p className="eyebrow">Organizer</p>
          <h1 className="font-serif text-display-md text-ink-900 mt-2">My events</h1>
          <p className="text-sm text-ink-500 mt-2">{data?.length ?? 0} events you're running.</p>
        </div>
        <Link to="/organizer/events/new" className="btn-primary">
          <Plus className="w-4 h-4" /> Create event
        </Link>
      </div>

      {!data || data.length === 0 ? (
        <EmptyState
          title="No events yet"
          description="Create your first event to start accepting reservations."
        />
      ) : (
        <div className="mt-8 card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-paper-50/60 text-ink-500 text-[11px] uppercase tracking-[0.16em] font-semibold">
              <tr>
                <th className="text-left px-5 py-3.5">Title</th>
                <th className="text-left px-5 py-3.5">Date</th>
                <th className="text-left px-5 py-3.5">Status</th>
                <th className="text-left px-5 py-3.5">Seats</th>
                <th className="text-right px-5 py-3.5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/70">
              {data.map((e) => (
                <tr key={e.id} className="hover:bg-paper-50/60 transition-colors">
                  <td className="px-5 py-4">
                    <Link to={`/events/${e.id}`} className="text-ink-900 hover:underline underline-offset-4 font-medium">
                      {e.title}
                    </Link>
                  </td>
                  <td className="px-5 py-4 text-ink-600">{formatDate(e.date)}</td>
                  <td className="px-5 py-4">
                    <span className={`badge ${statusColor(e.status)}`}>{e.status}</span>
                  </td>
                  <td className="px-5 py-4 text-ink-600 font-mono text-xs">
                    {e.capacity - e.seatsLeft}/{e.capacity}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        to={`/organizer/events/${e.id}/attendees`}
                        className="btn-ghost"
                        title="Attendees"
                      >
                        <Users className="w-4 h-4" />
                      </Link>
                      <Link
                        to={`/organizer/events/${e.id}/edit`}
                        className="btn-ghost"
                        title="Edit"
                      >
                        <Edit className="w-4 h-4" />
                      </Link>
                      {e.status === 'OPEN' && (
                        <button
                          onClick={() => close.mutate(e.id)}
                          className="btn-ghost"
                          title="Close registrations"
                        >
                          <XCircle className="w-4 h-4" />
                        </button>
                      )}
                      {e.status !== 'COMPLETED' && (
                        <button
                          onClick={() => complete.mutate(e.id)}
                          className="btn-ghost"
                          title="Mark completed"
                        >
                          <CheckCircle className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        onClick={() => {
                          if (confirm(`Delete "${e.title}"?`)) remove.mutate(e.id);
                        }}
                        className="btn-ghost text-rose-600"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

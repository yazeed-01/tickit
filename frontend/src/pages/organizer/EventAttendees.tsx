import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { ArrowLeft, UserX } from 'lucide-react';
import { api, apiErrorMessage } from '../../lib/api';
import { PageLoading, EmptyState } from '../../components/Loading';
import { formatDate, statusColor } from '../../lib/utils';
import type { Reservation } from '../../types';

export default function EventAttendees() {
  const { id = '' } = useParams();
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['attendees', id],
    queryFn: async () => (await api.get<any[]>(`/events/${id}/attendees`)).data,
  });

  const markAbsent = useMutation({
    mutationFn: (rid: string) => api.patch(`/tickets/${rid}/mark-absent`),
    onSuccess: () => {
      toast.success('Marked absent');
      qc.invalidateQueries({ queryKey: ['attendees', id] });
    },
    onError: (err) => toast.error(apiErrorMessage(err)),
  });

  if (isLoading) return <PageLoading />;

  return (
    <div className="container-app py-12">
      <Link to="/organizer/events" className="btn-link text-ink-500">
        <ArrowLeft className="w-4 h-4" /> Back to my events
      </Link>
      <p className="eyebrow mt-6">Organizer</p>
      <h1 className="font-serif text-display-md text-ink-900 mt-2">Attendees</h1>
      <p className="text-sm text-ink-500 mt-2">Mark absentees and review who registered.</p>

      {!data || data.length === 0 ? (
        <EmptyState title="No registrations yet" />
      ) : (
        <div className="card overflow-hidden mt-8">
          <table className="w-full text-sm">
            <thead className="bg-paper-50/60 text-[11px] uppercase tracking-[0.16em] text-ink-500 font-semibold">
              <tr>
                <th className="text-left px-5 py-3.5">Student</th>
                <th className="text-left px-5 py-3.5">Email</th>
                <th className="text-left px-5 py-3.5">Department</th>
                <th className="text-left px-5 py-3.5">Reserved at</th>
                <th className="text-left px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/70">
              {data.map((r: any) => (
                <tr key={r.id} className="hover:bg-paper-50/60 transition-colors">
                  <td className="px-5 py-4 font-medium text-ink-900">
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-paper-100 text-ink-700 text-xs font-semibold">
                        {r.user.name.charAt(0).toUpperCase()}
                      </span>
                      {r.user.name}
                    </div>
                  </td>
                  <td className="px-5 py-4 text-ink-600">{r.user.email}</td>
                  <td className="px-5 py-4 text-ink-600">{r.user.department}</td>
                  <td className="px-5 py-4 text-ink-600 font-mono text-xs">{formatDate(r.createdAt)}</td>
                  <td className="px-5 py-4">
                    <span className={`badge ${statusColor(r.status)}`}>{r.status}</span>
                  </td>
                  <td className="p-3 text-right">
                    {r.status === 'RESERVED' && (
                      <button
                        onClick={() => markAbsent.mutate(r.id)}
                        className="btn-ghost text-orange-600"
                        title="Mark absent"
                      >
                        <UserX className="w-4 h-4" />
                      </button>
                    )}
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

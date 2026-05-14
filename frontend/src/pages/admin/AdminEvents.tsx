import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Search, Edit, Trash2, Eye } from 'lucide-react';
import { api, apiErrorMessage } from '../../lib/api';
import { PageLoading, EmptyState } from '../../components/Loading';
import { formatDate, statusColor } from '../../lib/utils';

export default function AdminEvents() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['admin-events', page, search],
    queryFn: async () =>
      (
        await api.get('/admin/events', {
          params: { page, limit: 20, search: search || undefined },
        })
      ).data,
  });

  const remove = useMutation({
    mutationFn: (id: string) => api.delete(`/admin/events/${id}`),
    onSuccess: () => {
      toast.success('Event deleted');
      qc.invalidateQueries({ queryKey: ['admin-events'] });
    },
    onError: (err) => toast.error(apiErrorMessage(err)),
  });

  return (
    <div className="container-app py-12">
      <p className="eyebrow">Admin</p>
      <h1 className="font-serif text-display-md text-ink-900 mt-2">All events</h1>
      <p className="text-sm text-ink-500 mt-2">Audit and remove events across organizers.</p>
      <div className="relative mt-6 max-w-md">
        <Search className="w-4 h-4 absolute left-4 top-3 text-ink-400" />
        <input
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search title..."
          className="input pl-10"
        />
      </div>

      {isLoading ? (
        <PageLoading />
      ) : !data || data.data.length === 0 ? (
        <EmptyState title="No events found" />
      ) : (
        <div className="card overflow-hidden mt-8">
          <table className="w-full text-sm">
            <thead className="bg-paper-50/60 text-[11px] uppercase tracking-[0.16em] text-ink-500 font-semibold">
              <tr>
                <th className="text-left px-5 py-3.5">Title</th>
                <th className="text-left px-5 py-3.5">Organizer</th>
                <th className="text-left px-5 py-3.5">Date</th>
                <th className="text-left px-5 py-3.5">Status</th>
                <th className="text-left px-5 py-3.5">Reservations</th>
                <th className="px-5 py-3.5"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/70">
              {data.data.map((e: any) => (
                <tr key={e.id} className="hover:bg-paper-50/60 transition-colors">
                  <td className="px-5 py-4 font-medium text-ink-900">{e.title}</td>
                  <td className="px-5 py-4 text-ink-600">{e.organizer.name}</td>
                  <td className="px-5 py-4 text-ink-600">{formatDate(e.date)}</td>
                  <td className="px-5 py-4">
                    <span className={`badge ${statusColor(e.status)}`}>{e.status}</span>
                  </td>
                  <td className="px-5 py-4 text-ink-600 font-mono text-xs">{e._count.reservations}</td>
                  <td className="px-5 py-4 text-right">
                    <Link to={`/events/${e.id}`} className="btn-ghost" title="View">
                      <Eye className="w-4 h-4" />
                    </Link>
                    <Link
                      to={`/organizer/events/${e.id}/edit`}
                      className="btn-ghost"
                      title="Edit"
                    >
                      <Edit className="w-4 h-4" />
                    </Link>
                    <button
                      onClick={() => {
                        if (confirm(`Delete "${e.title}"?`)) remove.mutate(e.id);
                      }}
                      className="btn-ghost text-rose-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {data && data.meta.totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-6">
          <button onClick={() => setPage((p) => Math.max(1, p - 1))} className="btn-secondary">
            Previous
          </button>
          <span className="px-3 py-2 text-sm">
            Page {data.meta.page} of {data.meta.totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(data.meta.totalPages, p + 1))}
            className="btn-secondary"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

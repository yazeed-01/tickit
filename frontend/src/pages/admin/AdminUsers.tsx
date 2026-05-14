import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Search, ShieldOff, ShieldCheck, Trash2 } from 'lucide-react';
import { api, apiErrorMessage } from '../../lib/api';
import { PageLoading, EmptyState } from '../../components/Loading';
import { formatDate } from '../../lib/utils';

export default function AdminUsers() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['admin-users', page, search],
    queryFn: async () =>
      (
        await api.get('/admin/users', {
          params: { page, limit: 20, search: search || undefined },
        })
      ).data,
  });

  const toggleBlock = useMutation({
    mutationFn: (id: string) => api.patch(`/admin/users/${id}/toggle-block`),
    onSuccess: () => {
      toast.success('User updated');
      qc.invalidateQueries({ queryKey: ['admin-users'] });
    },
    onError: (err) => toast.error(apiErrorMessage(err)),
  });

  const remove = useMutation({
    mutationFn: (id: string) => api.delete(`/admin/users/${id}`),
    onSuccess: () => {
      toast.success('User deleted');
      qc.invalidateQueries({ queryKey: ['admin-users'] });
    },
    onError: (err) => toast.error(apiErrorMessage(err)),
  });

  return (
    <div className="container-app py-12">
      <p className="eyebrow">Admin</p>
      <h1 className="font-serif text-display-md text-ink-900 mt-2">Users</h1>
      <p className="text-sm text-ink-500 mt-2">Search, block and manage accounts.</p>
      <div className="relative mt-6 max-w-md">
        <Search className="w-4 h-4 absolute left-4 top-3 text-ink-400" />
        <input
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search name, email, department..."
          className="input pl-10"
        />
      </div>

      {isLoading ? (
        <PageLoading />
      ) : !data || data.data.length === 0 ? (
        <EmptyState title="No users found" />
      ) : (
        <div className="card overflow-hidden mt-8">
          <table className="w-full text-sm">
            <thead className="bg-paper-50/60 text-[11px] uppercase tracking-[0.16em] text-ink-500 font-semibold">
              <tr>
                <th className="text-left px-5 py-3.5">Name</th>
                <th className="text-left px-5 py-3.5">Email</th>
                <th className="text-left px-5 py-3.5">Role</th>
                <th className="text-left px-5 py-3.5">Department</th>
                <th className="text-left px-5 py-3.5">Joined</th>
                <th className="text-left px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/70">
              {data.data.map((u: any) => (
                <tr key={u.id} className="hover:bg-paper-50/60 transition-colors">
                  <td className="px-5 py-4 font-medium text-ink-900">
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-paper-100 text-ink-700 text-xs font-semibold">
                        {u.name.charAt(0).toUpperCase()}
                      </span>
                      {u.name}
                    </div>
                  </td>
                  <td className="px-5 py-4 text-ink-600">{u.email}</td>
                  <td className="px-5 py-4">
                    <span className="badge-outline">{u.role}</span>
                  </td>
                  <td className="px-5 py-4 text-ink-600">{u.department}</td>
                  <td className="px-5 py-4 text-ink-600 font-mono text-xs">{formatDate(u.createdAt, false)}</td>
                  <td className="px-5 py-4">
                    <span
                      className={`badge ${u.isBlocked ? 'bg-rose-50 text-rose-700 border border-rose-100' : 'bg-accent-50 text-accent-700 border border-accent-100'}`}
                    >
                      {u.isBlocked ? 'Blocked' : 'Active'}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button
                      onClick={() => toggleBlock.mutate(u.id)}
                      className="btn-ghost"
                      title={u.isBlocked ? 'Unblock' : 'Block'}
                    >
                      {u.isBlocked ? (
                        <ShieldCheck className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <ShieldOff className="w-4 h-4 text-amber-600" />
                      )}
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`Delete ${u.name}?`)) remove.mutate(u.id);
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

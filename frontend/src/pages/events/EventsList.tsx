import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search, Sliders, X } from 'lucide-react';
import { api } from '../../lib/api';
import { EventCard } from '../../components/EventCard';
import { CardSkeleton, EmptyState } from '../../components/Loading';
import type { EventItem, PaginatedResponse } from '../../types';
import { cn } from '../../lib/utils';

const CATEGORIES = ['EDUCATIONAL', 'SOCIAL', 'SPORTS', 'CULTURAL', 'TECHNICAL'];
const TYPES = ['WORKSHOP', 'SEMINAR', 'CLUB_SOCIAL', 'SPORTS_ACTIVITY'];

export default function EventsList() {
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    title: '',
    category: '',
    type: '',
    department: '',
    date: '',
    available: false,
  });

  const { data, isLoading } = useQuery({
    queryKey: ['events', page, filters],
    queryFn: async () => {
      const params: Record<string, string | number> = { page, limit: 12 };
      if (filters.title) params.title = filters.title;
      if (filters.category) params.category = filters.category;
      if (filters.type) params.type = filters.type;
      if (filters.department) params.department = filters.department;
      if (filters.date) params.date = filters.date;
      if (filters.available) params.available = 'true';
      const res = await api.get<PaginatedResponse<EventItem>>('/events', { params });
      return res.data;
    },
  });

  function update<K extends keyof typeof filters>(key: K, value: (typeof filters)[K]) {
    setFilters((f) => ({ ...f, [key]: value }));
    setPage(1);
  }

  function clearAll() {
    setFilters({ title: '', category: '', type: '', department: '', date: '', available: false });
    setPage(1);
  }

  const activeFilterCount =
    (filters.title ? 1 : 0) +
    (filters.category ? 1 : 0) +
    (filters.type ? 1 : 0) +
    (filters.department ? 1 : 0) +
    (filters.date ? 1 : 0) +
    (filters.available ? 1 : 0);

  return (
    <div className="container-app py-12">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="eyebrow">Browse</p>
          <h1 className="display-md mt-2 text-balance">
            Discover what's <span className="italic font-serif">happening on campus.</span>
          </h1>
          <p className="mt-3 text-ink-500 text-sm">
            {data?.meta.total ?? '—'} events listed{activeFilterCount > 0 && ' · filtered'}
          </p>
        </div>
      </div>

      {/* Filter bar */}
      <div className="mt-10 card p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 absolute left-4 top-3 text-ink-400" />
            <input
              value={filters.title}
              onChange={(e) => update('title', e.target.value)}
              placeholder="Search events..."
              className="input pl-10 border-transparent bg-paper-100 focus:bg-white"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={cn('btn-secondary', showFilters && 'bg-paper border-ink-300')}
          >
            <Sliders className="w-4 h-4" />
            Filters
            {activeFilterCount > 0 && (
              <span className="badge-ink ml-1 -mr-1">{activeFilterCount}</span>
            )}
          </button>
          {activeFilterCount > 0 && (
            <button onClick={clearAll} className="btn-ghost text-sm">
              <X className="w-3.5 h-3.5" /> Clear
            </button>
          )}
        </div>
        {showFilters && (
          <div className="mt-4 pt-4 border-t border-line/70 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            <Field label="Category">
              <select
                value={filters.category}
                onChange={(e) => update('category', e.target.value)}
                className="input"
              >
                <option value="">All</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </Field>
            <Field label="Type">
              <select
                value={filters.type}
                onChange={(e) => update('type', e.target.value)}
                className="input"
              >
                <option value="">All</option>
                {TYPES.map((t) => (
                  <option key={t} value={t}>{t.replace('_', ' ')}</option>
                ))}
              </select>
            </Field>
            <Field label="Date">
              <input
                type="date"
                value={filters.date}
                onChange={(e) => update('date', e.target.value)}
                className="input"
              />
            </Field>
            <Field label="Availability">
              <label className="flex items-center gap-2 h-[42px] text-sm text-ink-700">
                <input
                  type="checkbox"
                  checked={filters.available}
                  onChange={(e) => update('available', e.target.checked)}
                  className="rounded border-line"
                />
                Only show available
              </label>
            </Field>
          </div>
        )}
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : !data || data.data.length === 0 ? (
        <EmptyState
          title="No events match your filters"
          description="Try adjusting your search or clearing all filters."
          action={
            <button onClick={clearAll} className="btn-secondary">
              Clear filters
            </button>
          }
        />
      ) : (
        <>
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {data.data.map((e) => (
              <EventCard key={e.id} event={e} />
            ))}
          </div>
          {data.meta.totalPages > 1 && (
            <div className="mt-12 flex justify-center items-center gap-3">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="btn-secondary"
              >
                ← Previous
              </button>
              <span className="px-4 text-sm text-ink-500 font-mono">
                {data.meta.page} / {data.meta.totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(data.meta.totalPages, p + 1))}
                disabled={page >= data.meta.totalPages}
                className="btn-secondary"
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="label">{label}</label>
      {children}
    </div>
  );
}

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { api } from '../../lib/api';
import { PageLoading, EmptyState } from '../../components/Loading';

const COLORS = ['#0F9D6E', '#0A0A0A', '#F97316', '#0EA5E9', '#EC4899', '#A855F7', '#F59E0B'];

export default function OrganizerAnalytics() {
  const [eventId, setEventId] = useState<string>('');
  const { data: org, isLoading } = useQuery({
    queryKey: ['analytics-organizer'],
    queryFn: async () => (await api.get('/analytics/organizer')).data,
  });

  const { data: ev } = useQuery({
    queryKey: ['analytics-event', eventId],
    queryFn: async () => (await api.get(`/analytics/event/${eventId}`)).data,
    enabled: !!eventId,
  });

  if (isLoading) return <PageLoading />;
  if (!org)
    return <EmptyState title="No data yet" description="Create events to see analytics." />;

  return (
    <div className="container-app py-12 space-y-10">
      <div>
        <p className="eyebrow">Organizer</p>
        <h1 className="font-serif text-display-md text-ink-900 mt-2">Analytics</h1>
        <p className="text-sm text-ink-500 mt-2">
          Fill rates, attendance and breakdowns across your events.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        <Stat label="Total events" value={org.summary.totalEvents} />
        <Stat label="Total registrations" value={org.summary.totalReservations} />
        <Stat
          label="Avg fill rate"
          value={`${(org.summary.avgFillRate ?? 0).toFixed(0)}%`}
        />
        <Stat
          label="Cancellation rate"
          value={`${(org.summary.cancellationRate ?? 0).toFixed(0)}%`}
        />
      </div>

      <div className="card p-8">
        <h2 className="font-serif text-2xl">Top events</h2>
        <div className="mt-4 divide-y divide-line/70">
          {org.topEvents.length === 0 ? (
            <p className="text-sm text-ink-500">No events yet.</p>
          ) : (
            org.topEvents.map((e: any) => (
              <div key={e.id} className="py-3 flex items-center justify-between">
                <div>
                  <p className="font-medium text-ink-900">{e.title}</p>
                  <p className="text-xs text-ink-500">
                    {e.active + e.attended} reservations · {e.fillRate.toFixed(0)}% full
                  </p>
                </div>
                <div className="w-32 bg-paper-100 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="bg-ink-900 h-full transition-all duration-500"
                    style={{ width: `${Math.min(100, e.fillRate)}%` }}
                  />
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="card p-8">
        <h2 className="font-serif text-2xl">Per-event drill-down</h2>
        <select
          className="input mt-2 max-w-md"
          value={eventId}
          onChange={(e) => setEventId(e.target.value)}
        >
          <option value="">Select an event...</option>
          {org.events.map((e: any) => (
            <option key={e.id} value={e.id}>
              {e.title}
            </option>
          ))}
        </select>

        {ev && (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-sm font-medium text-ink-700 mb-2">Reservations over time</h3>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={ev.timeline}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Line
                      type="monotone"
                      dataKey="count"
                      stroke="#0F9D6E"
                      strokeWidth={2}
                      dot={{ r: 3 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div>
              <h3 className="text-sm font-medium text-ink-700 mb-2">By faculty</h3>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={ev.facultyBreakdown}
                      dataKey="value"
                      nameKey="name"
                      outerRadius={70}
                      label={(d) => d.name}
                    >
                      {ev.facultyBreakdown.map((_: any, i: number) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="md:col-span-2 grid grid-cols-2 sm:grid-cols-4 gap-3">
              <Stat label="Active" value={ev.summary.active} />
              <Stat label="Attended" value={ev.summary.attended} />
              <Stat label="Absent" value={ev.summary.absent} />
              <Stat label="Cancelled" value={ev.summary.cancelled} />
              <Stat
                label="Attendance"
                value={`${(ev.summary.attendanceRate ?? 0).toFixed(0)}%`}
              />
              <Stat label="Fill rate" value={`${(ev.summary.fillRate ?? 0).toFixed(0)}%`} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="card p-4">
      <p className="text-xs uppercase tracking-wide text-ink-500">{label}</p>
      <p className="mt-1 font-serif text-display-md text-ink-900">{value}</p>
    </div>
  );
}

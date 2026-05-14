import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Users, Calendar, Ticket, Shield, ArrowRight } from 'lucide-react';
import { api } from '../../lib/api';
import { PageLoading } from '../../components/Loading';

export default function AdminDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: async () => (await api.get('/admin/stats')).data,
  });

  if (isLoading) return <PageLoading />;
  if (!data) return null;

  return (
    <div className="container-app py-12 space-y-10">
      <div>
        <p className="eyebrow">Admin</p>
        <h1 className="font-serif text-display-md text-ink-900 mt-2">
          Platform <span className="italic">overview</span>
        </h1>
        <p className="text-sm text-ink-500 mt-2">Health, stats and quick actions.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        <Stat
          icon={<Users className="w-5 h-5" />}
          label="Total users"
          value={data.users.total}
          sub={`${data.users.students} students · ${data.users.organizers} organizers`}
        />
        <Stat
          icon={<Shield className="w-5 h-5" />}
          label="Blocked accounts"
          value={data.users.blocked}
          accent="rose"
        />
        <Stat
          icon={<Calendar className="w-5 h-5" />}
          label="Total events"
          value={data.events.total}
          sub={`${data.events.open} open · ${data.events.completed} completed`}
        />
        <Stat
          icon={<Ticket className="w-5 h-5" />}
          label="Reservations"
          value={data.reservations.total}
          sub={`${data.reservations.active} active · ${data.reservations.attended} attended`}
        />
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        <QuickLink to="/admin/users" title="Manage users" body="Search, block / unblock, delete accounts." />
        <QuickLink to="/admin/events" title="All events" body="Audit and remove events across organizers." />
      </div>
    </div>
  );
}

function Stat({
  icon,
  label,
  value,
  sub,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  sub?: string;
  accent?: 'rose';
}) {
  return (
    <div className="card p-6 card-hover">
      <div className="flex items-center justify-between">
        <span className="eyebrow">{label}</span>
        <span
          className={`flex h-9 w-9 items-center justify-center rounded-full ${
            accent === 'rose' ? 'bg-rose-50 text-rose-700' : 'bg-paper-100 text-ink-700'
          }`}
        >
          {icon}
        </span>
      </div>
      <p className="mt-5 font-serif text-5xl text-ink-900 leading-none">{value}</p>
      {sub && <p className="mt-3 text-xs text-ink-500">{sub}</p>}
    </div>
  );
}

function QuickLink({ to, title, body }: { to: string; title: string; body: string }) {
  return (
    <Link to={to} className="card card-hover p-6 group flex items-center justify-between gap-6">
      <div>
        <h3 className="font-serif text-2xl text-ink-900">{title}</h3>
        <p className="mt-1 text-sm text-ink-500">{body}</p>
      </div>
      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-paper-100 text-ink-900 group-hover:bg-ink-900 group-hover:text-paper transition-colors">
        <ArrowRight className="w-4 h-4" />
      </span>
    </Link>
  );
}

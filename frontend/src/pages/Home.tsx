import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Ticket, Activity, Users, QrCode, BarChart3, Bell } from 'lucide-react';

export default function Home() {
  return (
    <>
      {/* HERO */}
      <section className="container-app pt-16 sm:pt-24 pb-20">
        <div className="max-w-4xl">
          <p className="eyebrow inline-flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5" /> Built for universities
          </p>
          <h1 className="display mt-6 text-balance">
            Campus events,{' '}
            <span className="font-serif italic text-accent-700">made effortless.</span>
          </h1>
          <p className="mt-7 max-w-2xl text-lg text-ink-600 leading-relaxed text-balance">
            Discover workshops, seminars and club socials. Reserve a seat in one tap —
            get a digital QR ticket instantly, with live seat tracking and smart
            waitlists.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link to="/events" className="btn-primary">
              Browse events <ArrowRight className="w-4 h-4" />
            </Link>
            <Link to="/register" className="btn-secondary">
              Create an account
            </Link>
          </div>

          {/* trust strip */}
          <div className="mt-14 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-ink-500">
            <Stat label="Concurrency-safe" value="Zero overbooking" />
            <span className="hidden sm:inline text-ink-300">/</span>
            <Stat label="Real-time" value="Sub-second seat sync" />
            <span className="hidden sm:inline text-ink-300">/</span>
            <Stat label="Multi-role" value="Student · Organizer · Admin" />
          </div>
        </div>
      </section>

      <Divider />

      {/* FEATURES */}
      <section className="container-app py-20">
        <div className="flex items-end justify-between gap-6 mb-12 flex-wrap">
          <div>
            <p className="eyebrow">What's inside</p>
            <h2 className="display-md mt-3 max-w-2xl text-balance">
              Everything a campus needs to run events <span className="italic font-serif">beautifully.</span>
            </h2>
          </div>
          <Link to="/events" className="btn-link">
            See live events <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <Feature
            num="01"
            icon={<Ticket className="w-5 h-5" />}
            title="Digital QR tickets"
            description="Instant generation on reservation. Emailed and viewable in-app."
          />
          <Feature
            num="02"
            icon={<Activity className="w-5 h-5" />}
            title="Live seat tracking"
            description="WebSocket-powered counters update for every viewer in real time."
          />
          <Feature
            num="03"
            icon={<Users className="w-5 h-5" />}
            title="Auto waitlist"
            description="Sold out? Join the queue. We auto-promote the next student on cancellation."
          />
          <Feature
            num="04"
            icon={<QrCode className="w-5 h-5" />}
            title="QR attendance"
            description="Organizers scan tickets at the door. No paper, no manual lists."
          />
          <Feature
            num="05"
            icon={<BarChart3 className="w-5 h-5" />}
            title="Powerful analytics"
            description="Fill rates, attendance, faculty breakdowns and time-series."
          />
          <Feature
            num="06"
            icon={<Bell className="w-5 h-5" />}
            title="Smart notifications"
            description="Confirmations, reminders, and waitlist promotions — automatic."
          />
        </div>
      </section>

      <Divider />

      {/* HOW IT WORKS */}
      <section className="container-app py-20">
        <p className="eyebrow">How it works</p>
        <h2 className="display-md mt-3 max-w-2xl text-balance">
          From discovery to <span className="italic font-serif">check-in</span> in three steps.
        </h2>
        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-5">
          <Step n="01" title="Discover" body="Filter by date, category, type, or department. Sort by availability." />
          <Step n="02" title="Reserve" body="One-tap booking. Get a QR ticket on screen and in your inbox." />
          <Step n="03" title="Attend" body="Show the QR at the door. Get marked present instantly." />
        </div>
      </section>

      {/* CTA */}
      <section className="container-app py-20">
        <div className="surface relative overflow-hidden p-10 sm:p-14">
          <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-accent-100 opacity-60 blur-2xl" />
          <div className="relative max-w-2xl">
            <p className="eyebrow">Ready to ship</p>
            <h2 className="display-md mt-3 text-balance">
              Plan, sell out, and check in — all from one place.
            </h2>
            <p className="mt-5 text-ink-600 max-w-xl">
              Whether you're a student looking for the next workshop, or a department
              running a 200-person seminar — we've got the tooling.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/register" className="btn-primary">
                Create an account <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/events" className="btn-secondary">
                Just looking? Browse events
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function Divider() {
  return (
    <div className="container-app">
      <hr className="hr-soft" />
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline gap-2">
      <span className="text-ink-900 font-semibold">{value}</span>
      <span className="text-ink-400">·</span>
      <span>{label}</span>
    </div>
  );
}

function Feature({
  num,
  icon,
  title,
  description,
}: {
  num: string;
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="card card-hover p-6 group">
      <div className="flex items-center justify-between">
        <span className="font-mono text-xs text-ink-400 tracking-wider">{num}</span>
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-paper-100 text-ink-700 group-hover:bg-accent-50 group-hover:text-accent-700 transition-colors">
          {icon}
        </span>
      </div>
      <h3 className="mt-6 font-serif text-2xl text-ink-900 leading-tight">{title}</h3>
      <p className="mt-2 text-sm text-ink-500 leading-relaxed">{description}</p>
    </div>
  );
}

function Step({ n, title, body }: { n: string; title: string; body: string }) {
  return (
    <div className="relative p-6 surface">
      <span className="font-serif italic text-5xl text-accent-600 leading-none">{n}</span>
      <h3 className="mt-4 font-serif text-2xl">{title}</h3>
      <p className="mt-2 text-sm text-ink-500">{body}</p>
    </div>
  );
}

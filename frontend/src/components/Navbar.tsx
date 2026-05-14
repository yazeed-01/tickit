import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LogOut, User as UserIcon, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useAuthStore } from '../store/auth';
import { NotificationBell } from './NotificationBell';
import { cn } from '../lib/utils';

export function Navbar() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  function handleLogout() {
    logout();
    navigate('/login');
  }

  const studentLinks = [
    { to: '/events', label: 'Events' },
    { to: '/dashboard/tickets', label: 'Tickets' },
    { to: '/dashboard/waitlist', label: 'Waitlist' },
  ];
  const organizerLinks = [
    { to: '/events', label: 'Events' },
    { to: '/organizer/events', label: 'My events' },
    { to: '/dashboard/tickets', label: 'Tickets' },
    { to: '/organizer/analytics', label: 'Analytics' },
    { to: '/organizer/scan', label: 'Scan' },
  ];
  const adminLinks = [
    { to: '/events', label: 'Events' },
    { to: '/admin', label: 'Dashboard' },
    { to: '/admin/users', label: 'Users' },
    { to: '/admin/events', label: 'All events' },
  ];

  const links =
    user?.role === 'ADMIN' ? adminLinks : user?.role === 'ORGANIZER' ? organizerLinks : studentLinks;

  return (
    <nav className="sticky top-0 z-40 border-b border-line/60 bg-paper/80 backdrop-blur-md">
      <div className="container-app">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link to="/" className="group flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ink-900 text-paper font-serif text-sm font-medium">
              C
            </span>
            <span className="font-serif text-lg text-ink-900 italic">Campus</span>
            <span className="-ml-1 text-lg text-ink-900 font-medium">Events</span>
          </Link>

          {/* Desktop links */}
          <div className="hidden md:flex items-center gap-1">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === '/admin'}
                className={({ isActive }) =>
                  cn(
                    'relative px-3 py-2 text-sm font-medium transition-colors',
                    isActive ? 'text-ink-900' : 'text-ink-500 hover:text-ink-900',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {l.label}
                    {isActive && (
                      <span className="absolute left-3 right-3 -bottom-px h-px bg-ink-900" />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </div>

          {/* Right side */}
          <div className="hidden md:flex items-center gap-2">
            {user ? (
              <>
                <NotificationBell />
                <Link
                  to="/dashboard/profile"
                  className="flex items-center gap-2 px-3 py-2 text-sm text-ink-700 hover:text-ink-900 rounded-full transition-colors"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-paper-100 text-ink-700 text-xs font-semibold">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                  <span className="hidden lg:inline">{user.name.split(' ')[0]}</span>
                </Link>
                <button onClick={handleLogout} className="btn-ghost" aria-label="Logout">
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn-ghost">
                  Sign in
                </Link>
                <Link to="/register" className="btn-primary">
                  Get started →
                </Link>
              </>
            )}
          </div>

          {/* Mobile */}
          <button
            onClick={() => setOpen(!open)}
            className="md:hidden p-2 text-ink-700 rounded-full hover:bg-paper-100"
            aria-label="Menu"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {open && (
          <div className="md:hidden pb-5 flex flex-col gap-1 border-t border-line/60 pt-3">
            {user && (
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 text-sm text-ink-700">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-paper-100 text-ink-700 text-xs font-semibold">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                  {user.name}
                </div>
                <NotificationBell />
              </div>
            )}
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'block px-3 py-2 rounded-xl text-sm font-medium',
                    isActive ? 'bg-ink-900 text-paper' : 'text-ink-700 hover:bg-paper-100',
                  )
                }
              >
                {l.label}
              </NavLink>
            ))}
            {user ? (
              <button onClick={handleLogout} className="btn-secondary mt-2">
                <LogOut className="w-4 h-4" /> Sign out
              </button>
            ) : (
              <div className="flex gap-2 mt-2">
                <Link to="/login" className="btn-secondary flex-1">
                  Sign in
                </Link>
                <Link to="/register" className="btn-primary flex-1">
                  Get started
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}

import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';

export function Layout() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="mt-20 border-t border-line/60 bg-paper">
        <div className="container-app py-12">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ink-900 text-paper font-serif text-sm">
                  C
                </span>
                <span className="font-serif text-lg italic">Campus</span>
                <span className="-ml-1 text-lg font-medium">Events</span>
              </div>
              <p className="mt-2 text-sm text-ink-500 max-w-md">
                A modern ticketing platform for universities. Real-time seats,
                digital QR tickets, smart automation.
              </p>
            </div>
            <div className="text-xs text-ink-500">
              <p>© {new Date().getFullYear()} Campus Events</p>
              <p className="mt-1">NestJS + React · Real-time</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

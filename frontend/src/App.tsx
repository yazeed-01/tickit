import { Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { useAuthStore } from './store/auth';
import Home from './pages/Home';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import EventsList from './pages/events/EventsList';
import EventDetail from './pages/events/EventDetail';
import MyTickets from './pages/dashboard/MyTickets';
import MyWaitlist from './pages/dashboard/MyWaitlist';
import Profile from './pages/dashboard/Profile';
import OrganizerEvents from './pages/organizer/OrganizerEvents';
import CreateEvent from './pages/organizer/CreateEvent';
import EditEvent from './pages/organizer/EditEvent';
import OrganizerAnalytics from './pages/organizer/OrganizerAnalytics';
import EventAttendees from './pages/organizer/EventAttendees';
import QRScanner from './pages/organizer/QRScanner';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminEvents from './pages/admin/AdminEvents';
import NotFound from './pages/NotFound';

function HomeRedirect() {
  const user = useAuthStore((s) => s.user);
  if (!user) return <Home />;
  if (user.role === 'ADMIN') return <Navigate to="/admin" replace />;
  if (user.role === 'ORGANIZER') return <Navigate to="/organizer/events" replace />;
  return <Navigate to="/events" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomeRedirect />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route path="/events" element={<EventsList />} />
        <Route path="/events/:id" element={<EventDetail />} />

        <Route
          path="/dashboard/tickets"
          element={
            <ProtectedRoute roles={['STUDENT', 'ORGANIZER', 'ADMIN']}>
              <MyTickets />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/waitlist"
          element={
            <ProtectedRoute roles={['STUDENT', 'ORGANIZER', 'ADMIN']}>
              <MyWaitlist />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />

        <Route
          path="/organizer/events"
          element={
            <ProtectedRoute roles={['ORGANIZER', 'ADMIN']}>
              <OrganizerEvents />
            </ProtectedRoute>
          }
        />
        <Route
          path="/organizer/events/new"
          element={
            <ProtectedRoute roles={['ORGANIZER', 'ADMIN']}>
              <CreateEvent />
            </ProtectedRoute>
          }
        />
        <Route
          path="/organizer/events/:id/edit"
          element={
            <ProtectedRoute roles={['ORGANIZER', 'ADMIN']}>
              <EditEvent />
            </ProtectedRoute>
          }
        />
        <Route
          path="/organizer/events/:id/attendees"
          element={
            <ProtectedRoute roles={['ORGANIZER', 'ADMIN']}>
              <EventAttendees />
            </ProtectedRoute>
          }
        />
        <Route
          path="/organizer/analytics"
          element={
            <ProtectedRoute roles={['ORGANIZER', 'ADMIN']}>
              <OrganizerAnalytics />
            </ProtectedRoute>
          }
        />
        <Route
          path="/organizer/scan"
          element={
            <ProtectedRoute roles={['ORGANIZER', 'ADMIN']}>
              <QRScanner />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin"
          element={
            <ProtectedRoute roles={['ADMIN']}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute roles={['ADMIN']}>
              <AdminUsers />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/events"
          element={
            <ProtectedRoute roles={['ADMIN']}>
              <AdminEvents />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

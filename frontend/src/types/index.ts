export type Role = 'STUDENT' | 'ORGANIZER' | 'ADMIN';
export type EventType = 'WORKSHOP' | 'SEMINAR' | 'CLUB_SOCIAL' | 'SPORTS_ACTIVITY';
export type Category = 'EDUCATIONAL' | 'SOCIAL' | 'SPORTS' | 'CULTURAL' | 'TECHNICAL';
export type EventStatus = 'OPEN' | 'CLOSED' | 'COMPLETED' | 'EXPIRED';
export type ReservationStatus = 'RESERVED' | 'CANCELLED' | 'ATTENDED' | 'ABSENT';

export interface User {
  id: string;
  name: string;
  email: string;
  faculty: string;
  department: string;
  admissionYear: number;
  role: Role;
  isBlocked?: boolean;
  createdAt?: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export interface EventItem {
  id: string;
  title: string;
  description: string;
  organizerId: string;
  organizer?: { id: string; name: string; department?: string; email?: string };
  department: string;
  date: string;
  location: string;
  lat?: number | null;
  lng?: number | null;
  capacity: number;
  seatsLeft: number;
  category: Category;
  type: EventType;
  status: EventStatus;
  imageUrl?: string | null;
  avgRating?: number | null;
  createdAt: string;
  _count?: { reservations?: number; waitlists?: number; reviews?: number };
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: { total: number; page: number; limit: number; totalPages: number };
}

export interface Reservation {
  id: string;
  userId: string;
  eventId: string;
  status: ReservationStatus;
  qrCode?: string | null;
  createdAt: string;
  event?: EventItem;
}

export interface WaitlistEntry {
  id: string;
  userId: string;
  eventId: string;
  position: number;
  createdAt: string;
  event?: EventItem;
}

export interface NotificationItem {
  id: string;
  type: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface Review {
  id: string;
  userId: string;
  eventId: string;
  rating: number;
  comment?: string | null;
  createdAt: string;
  user?: { id: string; name: string };
  event?: { id: string; title: string };
}

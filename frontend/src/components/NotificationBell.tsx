import { Bell } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { api } from '../lib/api';
import { useSocket } from '../hooks/useSocket';
import { formatDate, cn } from '../lib/utils';
import type { NotificationItem } from '../types';

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const socket = useSocket();
  const qc = useQueryClient();

  const { data: notifs } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      const res = await api.get<NotificationItem[]>('/notifications');
      return res.data;
    },
    refetchInterval: 60000,
  });

  const unread = notifs?.filter((n) => !n.isRead).length ?? 0;

  const markAll = useMutation({
    mutationFn: () => api.patch('/notifications/read-all'),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  });

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  useEffect(() => {
    if (!socket) return;
    function onNotif(n: NotificationItem) {
      toast(n.message, { icon: '🔔', duration: 4000 });
      qc.invalidateQueries({ queryKey: ['notifications'] });
    }
    function onWaitlistPromoted() {
      qc.invalidateQueries({ queryKey: ['tickets'] });
      qc.invalidateQueries({ queryKey: ['waitlist-my'] });
    }
    socket.on('notification', onNotif);
    socket.on('waitlist-promoted', onWaitlistPromoted);
    return () => {
      socket.off('notification', onNotif);
      socket.off('waitlist-promoted', onWaitlistPromoted);
    };
  }, [socket, qc]);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="relative p-2 rounded-full hover:bg-paper-100 text-ink-600"
        aria-label="Notifications"
      >
        <Bell className="w-5 h-5" />
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 bg-rose-500 text-white text-[10px] font-bold rounded-full px-1.5 py-0.5 min-w-[18px] text-center">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-80 max-h-96 overflow-y-auto card z-50">
          <div className="flex items-center justify-between p-3 border-b border-line">
            <h4 className="font-semibold text-sm">Notifications</h4>
            {unread > 0 && (
              <button
                onClick={() => markAll.mutate()}
                className="text-xs text-brand-600 hover:underline"
              >
                Mark all read
              </button>
            )}
          </div>
          {!notifs || notifs.length === 0 ? (
            <div className="p-8 text-center text-sm text-ink-500">No notifications yet</div>
          ) : (
            <ul className="divide-y divide-line/70">
              {notifs.map((n) => (
                <li
                  key={n.id}
                  className={cn('p-3 hover:bg-paper-50', !n.isRead && 'bg-brand-50/50')}
                >
                  <p className="text-sm text-ink-800">{n.message}</p>
                  <p className="text-[11px] text-ink-400 mt-1">{formatDate(n.createdAt)}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

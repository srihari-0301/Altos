import React, { useCallback, useEffect, useState } from 'react';
import { Bell, Check, Info, AlertTriangle, CheckCircle } from 'lucide-react';
import { getNotifications, markNotificationRead } from '../api/endpoints';
import { Badge } from '../components/ui/Badge';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';

interface NotificationItem {
  id: number;
  title: string;
  message: string;
  type: string;
  is_read: boolean;
  created_at: string;
}

export const NotificationsPage: React.FC = () => {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const res = await getNotifications();
      if (Array.isArray(res.data)) setItems(res.data);
    } catch (err) {
      console.error('Failed to load notifications', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleMarkRead = async (id: number) => {
    try {
      await markNotificationRead(id);
      setItems((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
    } catch (err) {
      console.error('Failed to mark read', err);
    }
  };

  const unreadCount = items.filter((n) => !n.is_read).length;

  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-100 tracking-tight flex items-center gap-3">
            <Bell className="text-purple-400" />
            Notifications & Proactive Alerts
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Real-time alerts for deadlines, approvals, and agent briefings
          </p>
        </div>
        <Badge variant={unreadCount > 0 ? 'warning' : 'success'}>
          {unreadCount} Unread
        </Badge>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : items.length === 0 ? (
        <div className="p-8 rounded-xl text-center text-slate-400" style={{ background: '#161b22', border: '1px solid #30363d' }}>
          No notifications yet.
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((n) => (
            <div
              key={n.id}
              className="p-5 rounded-xl flex items-start justify-between gap-4"
              style={{
                background: n.is_read ? '#161b22' : '#1b2130',
                border: n.is_read ? '1px solid #30363d' : '1px solid #7c3aed66',
              }}
            >
              <div className="flex items-start gap-3">
                <div className="mt-1">
                  {n.type === 'warning' ? (
                    <AlertTriangle size={18} className="text-amber-400" />
                  ) : n.type === 'success' ? (
                    <CheckCircle size={18} className="text-emerald-400" />
                  ) : (
                    <Info size={18} className="text-blue-400" />
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-slate-100">{n.title}</h3>
                    {!n.is_read && <Badge variant="blue">New</Badge>}
                  </div>
                  <p className="text-sm text-slate-400 mt-1">{n.message}</p>
                  <p className="text-xs text-slate-500 mt-2">
                    {new Date(n.created_at).toLocaleString()}
                  </p>
                </div>
              </div>
              {!n.is_read && (
                <button
                  onClick={() => handleMarkRead(n.id)}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 text-slate-200 hover:bg-slate-700"
                >
                  <Check size={13} /> Mark Read
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

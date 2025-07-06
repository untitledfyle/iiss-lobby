import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { Bell } from 'lucide-react';

export default function Notifications({ userId }) {
  const [notifications, setNotifications] = useState([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!userId) return;
    async function fetchNotifications() {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });
      setNotifications(data || []);
    }
    fetchNotifications();
    // Optionally, poll or use real-time subscription here
  }, [userId]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAsRead = async (id) => {
    await supabase.from('notifications').update({ read: true }).eq('id', id);
    setNotifications(notifications => notifications.map(n => n.id === id ? { ...n, read: true } : n));
  };

  return (
    <div className="relative inline-block text-left">
      <button
        onClick={() => setOpen(o => !o)}
        className={
          'relative flex items-center justify-center w-10 h-10 rounded-full glass-effect border border-white/20 hover:bg-white/10 transition-colors focus:outline-none' +
          (open ? ' ring-2 ring-blue-400' : '')
        }
        aria-label="Notifications"
      >
        <Bell className="w-6 h-6 text-white" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-gray-900 animate-pulse" />
        )}
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-80 bg-gray-900 glass-effect border border-white/20 rounded-xl shadow-lg z-50">
          <div className="max-h-80 overflow-y-auto divide-y divide-white/10">
            {notifications.length === 0 && (
              <div className="p-4 text-white/70 text-center">No notifications</div>
            )}
            {notifications.map(n => (
              <div
                key={n.id}
                className={
                  'p-4 cursor-pointer hover:bg-white/5 transition-colors ' +
                  (n.read ? 'text-white/70 font-normal' : 'text-white font-bold')
                }
                onClick={() => markAsRead(n.id)}
              >
                <div>{n.message}</div>
                <div className="text-xs text-white/40 mt-1">{new Date(n.created_at).toLocaleString()}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
} 
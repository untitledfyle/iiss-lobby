import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';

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
    <div style={{ position: 'relative', display: 'inline-block' }}>
      <button onClick={() => setOpen(o => !o)} style={{ position: 'relative' }}>
        🔔 {unreadCount > 0 && <span style={{ color: 'red', fontWeight: 'bold' }}>({unreadCount})</span>}
      </button>
      {open && (
        <div style={{ position: 'absolute', right: 0, top: '2rem', background: '#fff', color: '#000', border: '1px solid #ccc', borderRadius: 8, minWidth: 250, zIndex: 100 }}>
          <div style={{ maxHeight: 300, overflowY: 'auto' }}>
            {notifications.length === 0 && <div style={{ padding: 16 }}>No notifications</div>}
            {notifications.map(n => (
              <div key={n.id} style={{ padding: 12, borderBottom: '1px solid #eee', fontWeight: n.read ? 'normal' : 'bold', cursor: 'pointer' }} onClick={() => markAsRead(n.id)}>
                {n.message}
                <div style={{ fontSize: 12, color: '#888' }}>{new Date(n.created_at).toLocaleString()}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
} 
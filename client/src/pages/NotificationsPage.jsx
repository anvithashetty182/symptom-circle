import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { notificationsApi } from '../api';
import { Bell, Check, CheckCheck, Trash2, MessageCircle, Heart, Sparkles, Shield, Star } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const NOTIF_ICONS = {
  comment: { icon: MessageCircle, color: 'oklch(0.55 0.24 280)', bg: 'oklch(0.97 0.02 280)' },
  upvote: { icon: Heart, color: 'oklch(0.58 0.22 15)', bg: 'oklch(0.97 0.03 15)' },
  similar_found: { icon: Sparkles, color: 'oklch(0.47 0.12 150)', bg: 'oklch(0.97 0.02 150)' },
  doctor_verified: { icon: Shield, color: 'oklch(0.47 0.12 150)', bg: 'oklch(0.97 0.02 150)' },
  post_featured: { icon: Star, color: 'oklch(0.78 0.18 75)', bg: 'oklch(0.97 0.02 75)' },
  system: { icon: Bell, color: '#71717a', bg: '#f4f4f5' },
  welcome: { icon: Heart, color: 'oklch(0.55 0.24 280)', bg: 'oklch(0.97 0.02 280)' },
};

const NotificationsPage = () => {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => notificationsApi.getAll({ page: 1, limit: 30 }),
  });

  const markReadMutation = useMutation({
    mutationFn: (id) => notificationsApi.markRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['notifications-count'] });
    },
  });

  const markAllMutation = useMutation({
    mutationFn: () => notificationsApi.markAllRead(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['notifications-count'] });
      toast.success('All caught up! ✓');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => notificationsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['notifications-count'] });
    },
  });

  const notifications = data?.data?.data?.notifications || [];
  const unread = notifications.filter(n => !n.isRead).length;

  return (
    <div style={{ maxWidth: '680px', margin: '0 auto', padding: '40px 24px' }}>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '32px' }}>
          <div>
            <h1 style={{ fontFamily: 'Fraunces, serif', fontSize: '2rem', fontWeight: 700, color: '#09090b', marginBottom: '4px' }}>Notifications</h1>
            {unread > 0 && <p style={{ color: '#71717a', fontSize: '0.9375rem' }}>{unread} unread</p>}
          </div>
          {unread > 0 && (
            <button onClick={() => markAllMutation.mutate()} className="btn btn-secondary" style={{ fontSize: '0.875rem' }}>
              <CheckCheck size={15} /> Mark all read
            </button>
          )}
        </div>

        {isLoading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {[1,2,3,4,5].map(i => <div key={i} className="skeleton" style={{ height: '72px', borderRadius: '12px' }} />)}
          </div>
        ) : notifications.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 0' }}>
            <Bell size={48} style={{ color: '#d4d4d8', margin: '0 auto 16px' }} />
            <h2 style={{ fontFamily: 'Fraunces, serif', fontSize: '1.5rem', fontWeight: 700, color: '#09090b', marginBottom: '8px' }}>All caught up</h2>
            <p style={{ color: '#71717a' }}>No notifications yet. Engage with the community to receive them.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {notifications.map((n, i) => {
              const ni = NOTIF_ICONS[n.type] || NOTIF_ICONS.system;
              const Icon = ni.icon;
              return (
                <motion.div key={n._id} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }} style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '14px 16px', background: n.isRead ? 'white' : 'oklch(0.97 0.02 280)', border: `1px solid ${n.isRead ? '#e4e4e7' : 'oklch(0.86 0.10 280 / 0.4)'}`, borderRadius: '12px', transition: 'all 0.15s' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: ni.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Icon size={18} style={{ color: ni.color }} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontWeight: n.isRead ? 400 : 600, color: '#09090b', fontSize: '0.9375rem', marginBottom: '2px' }}>{n.title}</p>
                    <p style={{ color: '#71717a', fontSize: '0.8125rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{n.message}</p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                    <span style={{ fontSize: '0.75rem', color: '#a1a1aa' }}>{format(new Date(n.createdAt), 'MMM d')}</span>
                    {!n.isRead && (
                      <button onClick={() => markReadMutation.mutate(n._id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'oklch(0.55 0.24 280)', display: 'flex', padding: '4px' }} title="Mark read">
                        <Check size={15} />
                      </button>
                    )}
                    <button onClick={() => deleteMutation.mutate(n._id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#d4d4d8', display: 'flex', padding: '4px' }} title="Delete">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default NotificationsPage;

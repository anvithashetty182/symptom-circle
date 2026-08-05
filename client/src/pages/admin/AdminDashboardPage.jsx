import { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '../../api';
import {
  Users, BarChart3, Shield, Flag, TrendingUp,
  CheckCircle, XCircle, UserCheck, AlertTriangle, Activity,
} from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const TABS = [
  { id: 'overview',  label: 'Overview',    icon: BarChart3 },
  { id: 'users',     label: 'Users',       icon: Users },
  { id: 'doctors',   label: 'Doctors',     icon: UserCheck },
  { id: 'reports',   label: 'Reports',     icon: Flag },
];

const AdminDashboardPage = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const queryClient = useQueryClient();

  const { data: statsData } = useQuery({ queryKey: ['admin-stats'], queryFn: () => adminApi.getStats() });
  const { data: analyticsData } = useQuery({ queryKey: ['admin-analytics'], queryFn: () => adminApi.getAnalytics() });
  const { data: usersData } = useQuery({ queryKey: ['admin-users'], queryFn: () => adminApi.getUsers(), enabled: activeTab === 'users' });
  const { data: doctorsData } = useQuery({ queryKey: ['admin-doctors'], queryFn: () => adminApi.getPendingDoctors(), enabled: activeTab === 'doctors' });
  const { data: reportsData } = useQuery({ queryKey: ['admin-reports'], queryFn: () => adminApi.getReports({ status: 'pending' }), enabled: activeTab === 'reports' });

  const toggleUserMutation = useMutation({
    mutationFn: (userId) => adminApi.toggleUserStatus(userId),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['admin-users'] }); toast.success('User status updated'); },
  });

  const verifyDoctorMutation = useMutation({
    mutationFn: ({ doctorId, action }) => adminApi.verifyDoctor(doctorId, { action }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['admin-doctors'] }); toast.success('Doctor status updated'); },
  });

  const resolveReportMutation = useMutation({
    mutationFn: ({ reportId, action }) => adminApi.resolveReport(reportId, { action }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['admin-reports'] }); toast.success('Report resolved'); },
  });

  const stats = statsData?.data?.data;
  const analytics = analyticsData?.data?.data;
  const users = usersData?.data?.data?.users || [];
  const doctors = doctorsData?.data?.data?.doctors || [];
  const reports = reportsData?.data?.data?.reports || [];

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '40px 24px' }}>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontFamily: 'Fraunces, serif', fontSize: '2rem', fontWeight: 700, color: '#09090b', marginBottom: '6px' }}>Admin Dashboard</h1>
          <p style={{ color: '#71717a' }}>Platform management and moderation.</p>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '4px', marginBottom: '28px', borderBottom: '1px solid #e4e4e7', paddingBottom: '0' }}>
          {TABS.map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => setActiveTab(id)} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '10px 16px', border: 'none', background: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '0.9375rem', color: activeTab === id ? 'oklch(0.55 0.24 280)' : '#71717a', borderBottom: `2px solid ${activeTab === id ? 'oklch(0.55 0.24 280)' : 'transparent'}`, marginBottom: '-1px', transition: 'all 0.15s' }}>
              <Icon size={15} /> {label}
            </button>
          ))}
        </div>

        {/* Overview */}
        {activeTab === 'overview' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {stats && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '14px', marginBottom: '32px' }}>
                {[
                  { label: 'Total Users', value: stats.users, icon: Users, color: 'oklch(0.55 0.24 280)' },
                  { label: 'Public Journeys', value: stats.journeys, icon: Activity, color: 'oklch(0.47 0.12 150)' },
                  { label: 'Community Posts', value: stats.posts, icon: BarChart3, color: 'oklch(0.58 0.22 15)' },
                  { label: 'Recovery Stories', value: stats.recoveredJourneys, icon: TrendingUp, color: 'oklch(0.78 0.18 75)' },
                ].map(s => (
                  <div key={s.label} style={{ background: 'white', border: '1px solid #e4e4e7', borderRadius: '14px', padding: '20px', display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: s.color + '18', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <s.icon size={20} style={{ color: s.color }} />
                    </div>
                    <div>
                      <div style={{ fontFamily: 'Fraunces, serif', fontSize: '1.5rem', fontWeight: 700, color: '#09090b' }}>{s.value?.toLocaleString() || '0'}</div>
                      <div style={{ fontSize: '0.8125rem', color: '#71717a' }}>{s.label}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {analytics && (
              <div style={{ background: 'white', border: '1px solid #e4e4e7', borderRadius: '14px', padding: '24px', marginBottom: '24px' }}>
                <h3 style={{ fontWeight: 700, color: '#09090b', marginBottom: '16px' }}>Last 30 Days</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
                  {[
                    { label: 'New Users', value: analytics.last30Days?.newUsers },
                    { label: 'New Posts', value: analytics.last30Days?.newPosts },
                    { label: 'New Journeys', value: analytics.last30Days?.newJournals },
                  ].map(m => (
                    <div key={m.label} style={{ textAlign: 'center', padding: '16px', background: '#fafafa', borderRadius: '10px' }}>
                      <div style={{ fontFamily: 'Fraunces, serif', fontSize: '2rem', fontWeight: 700, color: '#09090b' }}>{m.value || 0}</div>
                      <div style={{ fontSize: '0.875rem', color: '#71717a' }}>{m.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {analytics?.topSymptoms?.length > 0 && (
              <div style={{ background: 'white', border: '1px solid #e4e4e7', borderRadius: '14px', padding: '24px' }}>
                <h3 style={{ fontWeight: 700, color: '#09090b', marginBottom: '16px' }}>Top Reported Symptoms</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {analytics.topSymptoms.map((s, i) => (
                    <div key={s._id} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span style={{ width: '20px', fontSize: '0.8125rem', color: '#a1a1aa', textAlign: 'right' }}>#{i+1}</span>
                      <span style={{ flex: 1, fontWeight: 500, color: '#3f3f46' }}>{s._id || s.symptom}</span>
                      <span style={{ fontWeight: 700, color: 'oklch(0.55 0.24 280)' }}>{s.count}</span>
                      <div style={{ width: '100px', height: '6px', background: '#f4f4f5', borderRadius: '999px', overflow: 'hidden' }}>
                        <div style={{ width: `${Math.round((s.count / analytics.topSymptoms[0].count) * 100)}%`, height: '100%', background: 'oklch(0.55 0.24 280)', borderRadius: '999px' }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* Users */}
        {activeTab === 'users' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {users.length === 0 && <p style={{ color: '#71717a', textAlign: 'center', padding: '40px 0' }}>No users found.</p>}
              {users.map(u => (
                <div key={u._id} style={{ display: 'flex', alignItems: 'center', gap: '14px', background: 'white', border: '1px solid #e4e4e7', borderRadius: '12px', padding: '14px 18px' }}>
                  <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'linear-gradient(135deg, oklch(0.55 0.24 280), oklch(0.58 0.22 15))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.875rem', fontWeight: 700, color: 'white', flexShrink: 0 }}>
                    {u.name?.charAt(0)?.toUpperCase()}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, color: '#09090b' }}>{u.name}</div>
                    <div style={{ fontSize: '0.8125rem', color: '#a1a1aa' }}>{u.email} · <span style={{ textTransform: 'capitalize' }}>{u.role}</span></div>
                  </div>
                  <span style={{ padding: '2px 8px', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 600, background: u.isActive ? 'oklch(0.97 0.02 150)' : '#f4f4f5', color: u.isActive ? 'oklch(0.40 0.12 150)' : '#71717a' }}>
                    {u.isActive ? 'Active' : 'Inactive'}
                  </span>
                  <button onClick={() => toggleUserMutation.mutate(u._id)} style={{ padding: '6px 12px', border: '1px solid #e4e4e7', borderRadius: '8px', background: 'white', cursor: 'pointer', fontSize: '0.8125rem', color: '#71717a', fontWeight: 500 }}>
                    {u.isActive ? 'Deactivate' : 'Activate'}
                  </button>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Doctors */}
        {activeTab === 'doctors' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <h3 style={{ fontWeight: 700, color: '#09090b', marginBottom: '16px' }}>Pending Verifications</h3>
            {doctors.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 0' }}>
                <UserCheck size={48} style={{ color: '#d4d4d8', margin: '0 auto 16px' }} />
                <p style={{ color: '#71717a' }}>No pending doctor verifications.</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {doctors.map(d => (
                  <div key={d._id} style={{ background: 'white', border: '1px solid #e4e4e7', borderRadius: '14px', padding: '20px' }}>
                    <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700, color: '#09090b', marginBottom: '4px' }}>{d.user?.name}</div>
                        <div style={{ fontSize: '0.875rem', color: '#71717a', marginBottom: '8px' }}>{d.specialty} · License: {d.licenseNumber}</div>
                        {d.institution && <div style={{ fontSize: '0.8125rem', color: '#a1a1aa' }}>{d.institution}</div>}
                      </div>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button onClick={() => verifyDoctorMutation.mutate({ doctorId: d._id, action: 'approve' })} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', border: 'none', borderRadius: '8px', background: 'oklch(0.97 0.02 150)', color: 'oklch(0.40 0.12 150)', cursor: 'pointer', fontWeight: 600, fontSize: '0.875rem' }}>
                          <CheckCircle size={15} /> Approve
                        </button>
                        <button onClick={() => verifyDoctorMutation.mutate({ doctorId: d._id, action: 'reject' })} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', border: 'none', borderRadius: '8px', background: 'oklch(0.97 0.03 15)', color: 'oklch(0.50 0.24 15)', cursor: 'pointer', fontWeight: 600, fontSize: '0.875rem' }}>
                          <XCircle size={15} /> Reject
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* Reports */}
        {activeTab === 'reports' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {reports.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 0' }}>
                <Flag size={48} style={{ color: '#d4d4d8', margin: '0 auto 16px' }} />
                <p style={{ color: '#71717a' }}>No pending reports.</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {reports.map(r => (
                  <div key={r._id} style={{ background: 'white', border: '1px solid #e4e4e7', borderRadius: '12px', padding: '18px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
                      <div>
                        <div style={{ fontWeight: 600, color: '#09090b', marginBottom: '4px', textTransform: 'capitalize' }}>
                          {r.reason?.replace(/_/g, ' ')} — {r.targetType}
                        </div>
                        <div style={{ fontSize: '0.875rem', color: '#71717a' }}>{r.description}</div>
                        <div style={{ fontSize: '0.75rem', color: '#a1a1aa', marginTop: '6px' }}>
                          Reported by {r.reporter?.name} · {format(new Date(r.createdAt), 'MMM d, yyyy')}
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button onClick={() => resolveReportMutation.mutate({ reportId: r._id, action: 'hide_content' })} style={{ padding: '6px 12px', border: 'none', borderRadius: '8px', background: 'oklch(0.97 0.03 15)', color: 'oklch(0.50 0.24 15)', cursor: 'pointer', fontSize: '0.8125rem', fontWeight: 600 }}>
                          Hide content
                        </button>
                        <button onClick={() => resolveReportMutation.mutate({ reportId: r._id, action: 'dismiss' })} style={{ padding: '6px 12px', border: '1px solid #e4e4e7', borderRadius: '8px', background: 'white', color: '#71717a', cursor: 'pointer', fontSize: '0.8125rem', fontWeight: 600 }}>
                          Dismiss
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </motion.div>
    </div>
  );
};

export default AdminDashboardPage;

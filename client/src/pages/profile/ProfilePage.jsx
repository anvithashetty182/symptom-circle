import { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { useAuth } from '../../contexts/AuthContext';
import { usersApi } from '../../api';
import { User, Settings, BookOpen, Lock, Loader2, Check } from 'lucide-react';
import toast from 'react-hot-toast';

const TABS = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'privacy', label: 'Privacy', icon: Lock },
  { id: 'password', label: 'Password', icon: Settings },
];

const ProfilePage = () => {
  const { user, updateUser } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');

  const { register: regProfile, handleSubmit: hsProfile, formState: { isSubmitting: ps } } = useForm({
    defaultValues: { name: user?.name || '', bio: user?.bio || '', age: user?.age || '', gender: user?.gender || '', 'location.city': user?.location?.city || '', 'location.country': user?.location?.country || '' },
  });

  const { register: regPwd, handleSubmit: hsPwd, reset: resetPwd, formState: { isSubmitting: pwdS } } = useForm();

  const profileMutation = useMutation({
    mutationFn: (data) => usersApi.updateProfile(data),
    onSuccess: (res) => { updateUser(res.data.data.user); toast.success('Profile updated!'); },
    onError: () => toast.error('Failed to update profile'),
  });

  const pwdMutation = useMutation({
    mutationFn: (data) => usersApi.changePassword(data),
    onSuccess: () => { toast.success('Password changed!'); resetPwd(); },
    onError: (err) => toast.error(err?.response?.data?.message || 'Failed to change password'),
  });

  return (
    <div style={{ maxWidth: '760px', margin: '0 auto', padding: '40px 24px' }}>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        {/* Profile Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '40px' }}>
          <div style={{ width: '72px', height: '72px', borderRadius: '50%', background: 'linear-gradient(135deg, oklch(0.55 0.24 280), oklch(0.58 0.22 15))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.75rem', fontWeight: 700, color: 'white', flexShrink: 0 }}>
            {user?.name?.charAt(0)?.toUpperCase()}
          </div>
          <div>
            <h1 style={{ fontFamily: 'Fraunces, serif', fontSize: '1.75rem', fontWeight: 700, color: '#09090b', marginBottom: '4px' }}>{user?.name}</h1>
            <p style={{ color: '#71717a', fontSize: '0.9375rem' }}>{user?.email} · <span style={{ textTransform: 'capitalize', fontWeight: 500, color: 'oklch(0.55 0.24 280)' }}>{user?.role}</span></p>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '4px', marginBottom: '28px', borderBottom: '1px solid #e4e4e7', paddingBottom: '0' }}>
          {TABS.map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => setActiveTab(id)} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '10px 16px', border: 'none', background: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '0.9375rem', color: activeTab === id ? 'oklch(0.55 0.24 280)' : '#71717a', borderBottom: `2px solid ${activeTab === id ? 'oklch(0.55 0.24 280)' : 'transparent'}`, marginBottom: '-1px', transition: 'all 0.15s' }}>
              <Icon size={15} /> {label}
            </button>
          ))}
        </div>

        {/* Profile Tab */}
        {activeTab === 'profile' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <form onSubmit={hsProfile(d => profileMutation.mutate(d))} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontWeight: 600, fontSize: '0.875rem', color: '#3f3f46', marginBottom: '6px' }}>Full Name</label>
                  <input {...regProfile('name')} className="input-base" />
                </div>
                <div>
                  <label style={{ display: 'block', fontWeight: 600, fontSize: '0.875rem', color: '#3f3f46', marginBottom: '6px' }}>Gender</label>
                  <select {...regProfile('gender')} className="input-base" style={{ cursor: 'pointer' }}>
                    <option value="">Prefer not to say</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="non-binary">Non-binary</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontWeight: 600, fontSize: '0.875rem', color: '#3f3f46', marginBottom: '6px' }}>Bio</label>
                <textarea {...regProfile('bio')} placeholder="Tell the community a bit about yourself..." className="input-base" rows={3} style={{ resize: 'vertical' }} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontWeight: 600, fontSize: '0.875rem', color: '#3f3f46', marginBottom: '6px' }}>City</label>
                  <input {...regProfile('location.city')} placeholder="Optional" className="input-base" />
                </div>
                <div>
                  <label style={{ display: 'block', fontWeight: 600, fontSize: '0.875rem', color: '#3f3f46', marginBottom: '6px' }}>Age</label>
                  <input {...regProfile('age')} type="number" min="0" max="120" placeholder="Optional" className="input-base" />
                </div>
              </div>

              <motion.button type="submit" disabled={profileMutation.isPending} whileTap={{ scale: 0.97 }} className="btn btn-primary" style={{ alignSelf: 'flex-start', padding: '10px 24px' }}>
                {profileMutation.isPending ? <><Loader2 size={15} /> Saving...</> : <><Check size={15} /> Save changes</>}
              </motion.button>
            </form>
          </motion.div>
        )}

        {/* Privacy Tab */}
        {activeTab === 'privacy' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <p style={{ color: '#71717a', marginBottom: '24px' }}>Control how your information is shared with the community.</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {[
                { key: 'privacySettings.allowSimilarMatching', label: 'Allow AI similarity matching', desc: 'Your anonymized journal data is used to find similar journeys for others' },
                { key: 'privacySettings.anonymousPosting', label: 'Post anonymously by default', desc: 'New posts and comments will be anonymous unless changed' },
                { key: 'privacySettings.showAge', label: 'Show age on profile', desc: 'Your age will be visible to community members' },
                { key: 'privacySettings.showGender', label: 'Show gender on profile', desc: 'Your gender will be visible to community members' },
              ].map(({ key, label, desc }) => (
                <div key={key} style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '20px', padding: '16px', background: 'white', border: '1px solid #e4e4e7', borderRadius: '12px' }}>
                  <div>
                    <div style={{ fontWeight: 600, color: '#3f3f46', marginBottom: '4px' }}>{label}</div>
                    <div style={{ fontSize: '0.8125rem', color: '#a1a1aa' }}>{desc}</div>
                  </div>
                  <input type="checkbox" defaultChecked={user?.privacySettings?.[key.split('.')[1]]} onChange={e => profileMutation.mutate({ [key]: e.target.checked })} style={{ width: '18px', height: '18px', accentColor: 'oklch(0.55 0.24 280)', flexShrink: 0, marginTop: '2px' }} />
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Password Tab */}
        {activeTab === 'password' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <form onSubmit={hsPwd(d => pwdMutation.mutate(d))} style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '400px' }}>
              <div>
                <label style={{ display: 'block', fontWeight: 600, fontSize: '0.875rem', color: '#3f3f46', marginBottom: '6px' }}>Current Password</label>
                <input {...regPwd('currentPassword', { required: true })} type="password" placeholder="••••••••" className="input-base" autoComplete="current-password" />
              </div>
              <div>
                <label style={{ display: 'block', fontWeight: 600, fontSize: '0.875rem', color: '#3f3f46', marginBottom: '6px' }}>New Password</label>
                <input {...regPwd('newPassword', { required: true, minLength: 8 })} type="password" placeholder="8+ characters" className="input-base" autoComplete="new-password" />
              </div>
              <motion.button type="submit" disabled={pwdMutation.isPending} whileTap={{ scale: 0.97 }} className="btn btn-primary" style={{ alignSelf: 'flex-start', padding: '10px 24px' }}>
                {pwdMutation.isPending ? <><Loader2 size={15} /> Changing...</> : 'Change password'}
              </motion.button>
            </form>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
};

export default ProfilePage;

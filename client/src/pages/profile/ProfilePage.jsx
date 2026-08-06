import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { useAuth } from '../../contexts/AuthContext';
import { usersApi, doctorsApi } from '../../api';
import PasswordStrengthMeter from '../../components/ui/PasswordStrengthMeter';
import {
  User, Settings, Lock, Loader2, Check, Camera, Stethoscope,
  ShieldCheck, Upload, FileText, Heart, Phone, AlertCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const isDoctor = user?.role === 'doctor';
  const [activeTab, setActiveTab] = useState('profile');
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingCertificate, setUploadingCertificate] = useState(false);
  const [pwdError, setPwdError] = useState('');

  // Doctor profile query
  const { data: docData, refetch: refetchDoc } = useQuery({
    queryKey: ['my-doctor-profile'],
    queryFn: () => doctorsApi.getMe(),
    enabled: isDoctor,
  });

  const doctor = docData?.data?.data?.doctor;

  // Basic Profile form
  const { register: regProfile, handleSubmit: hsProfile } = useForm({
    defaultValues: {
      name: user?.name || '',
      bio: user?.bio || '',
      age: user?.age || '',
      gender: user?.gender || '',
      'location.city': user?.location?.city || '',
      'location.country': user?.location?.country || '',
      bloodGroup: user?.bloodGroup || '',
      knownAllergies: user?.knownAllergies?.join(', ') || '',
      medicalConditions: user?.medicalConditions?.join(', ') || '',
      'emergencyContact.name': user?.emergencyContact?.name || '',
      'emergencyContact.phone': user?.emergencyContact?.phone || '',
      'emergencyContact.relation': user?.emergencyContact?.relation || '',
    },
  });

  // Doctor Profile form
  const { register: regDoc, handleSubmit: hsDoc } = useForm({
    defaultValues: {
      specialty: doctor?.specialty || '',
      bio: doctor?.bio || '',
      institution: doctor?.institution || '',
      yearsOfExperience: doctor?.yearsOfExperience || 0,
      qualification: doctor?.qualification || '',
      languages: doctor?.languages?.join(', ') || '',
      consultationMode: doctor?.consultationMode || 'online',
    },
  });

  // Password form
  const { register: regPwd, handleSubmit: hsPwd, reset: resetPwd, watch: watchPwd } = useForm();
  const newPasswordValue = watchPwd('newPassword') || '';

  // Profile update mutation
  const profileMutation = useMutation({
    mutationFn: (data) => {
      const formatted = {
        ...data,
        knownAllergies: typeof data.knownAllergies === 'string' ? data.knownAllergies.split(',').map((s) => s.trim()).filter(Boolean) : data.knownAllergies,
        medicalConditions: typeof data.medicalConditions === 'string' ? data.medicalConditions.split(',').map((s) => s.trim()).filter(Boolean) : data.medicalConditions,
      };
      return usersApi.updateProfile(formatted);
    },
    onSuccess: (res) => {
      updateUser(res.data.data.user);
      toast.success('Profile updated successfully!');
    },
    onError: () => toast.error('Failed to update profile'),
  });

  // Doctor profile mutation
  const doctorMutation = useMutation({
    mutationFn: (data) => {
      const formatted = {
        ...data,
        languages: typeof data.languages === 'string' ? data.languages.split(',').map((s) => s.trim()).filter(Boolean) : data.languages,
      };
      return doctorsApi.updateProfile(formatted);
    },
    onSuccess: () => {
      refetchDoc();
      toast.success('Doctor profile updated!');
    },
    onError: () => toast.error('Failed to update doctor profile'),
  });

  // Password mutation
  const pwdMutation = useMutation({
    mutationFn: (data) => usersApi.changePassword(data),
    onSuccess: () => {
      toast.success('Password changed successfully!');
      setPwdError('');
      resetPwd();
    },
    onError: (err) => {
      const msg = err?.response?.data?.message || 'Incorrect current password. Please try again.';
      setPwdError(msg);
      toast.error('Failed to change password: Incorrect current password');
    },
  });

  // Avatar upload
  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('avatar', file);

    setUploadingAvatar(true);
    try {
      const { data } = await usersApi.uploadAvatar(formData);
      updateUser(data.data.user);
      toast.success('Profile picture updated via Cloudinary!');
    } catch {
      toast.error('Failed to upload image');
    } finally {
      setUploadingAvatar(false);
    }
  };

  // Certificate upload
  const handleCertificateChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('certificate', file);

    setUploadingCertificate(true);
    try {
      await doctorsApi.uploadCertificate(formData);
      refetchDoc();
      toast.success('Verification certificate uploaded!');
    } catch {
      toast.error('Failed to upload certificate');
    } finally {
      setUploadingCertificate(false);
    }
  };

  const TABS = [
    { id: 'profile', label: 'Basic Profile', icon: User },
    { id: 'health', label: 'Health Info', icon: Heart },
    ...(isDoctor ? [{ id: 'doctor', label: 'Doctor Profile', icon: Stethoscope }] : []),
    { id: 'privacy', label: 'Privacy', icon: Lock },
    { id: 'password', label: 'Password', icon: Settings },
  ];

  return (
    <div style={{ maxWidth: '840px', margin: '0 auto', padding: '40px 24px' }}>
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
        {/* Profile Header */}
        <div style={{ background: 'white', border: '1px solid #e4e4e7', borderRadius: '20px', padding: '28px 32px', marginBottom: '32px', display: 'flex', alignItems: 'center', gap: '24px', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative' }}>
            <div style={{
              width: '84px',
              height: '84px',
              borderRadius: '50%',
              overflow: 'hidden',
              background: user?.avatar?.url ? 'none' : 'linear-gradient(135deg, oklch(0.55 0.24 280), oklch(0.58 0.22 15))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '2rem',
              fontWeight: 700,
              color: 'white',
              border: '2px solid white',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
            }}>
              {user?.avatar?.url ? (
                <img src={user.avatar.url} alt={user.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                user?.name?.charAt(0)?.toUpperCase()
              )}
            </div>

            <label style={{
              position: 'absolute',
              bottom: 0,
              right: 0,
              background: 'oklch(0.55 0.24 280)',
              color: 'white',
              width: '28px',
              height: '28px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
            }}>
              {uploadingAvatar ? <Loader2 size={14} className="spin" /> : <Camera size={14} />}
              <input type="file" accept="image/*" onChange={handleAvatarChange} style={{ display: 'none' }} />
            </label>
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
              <h1 style={{ fontFamily: 'Fraunces, serif', fontSize: '1.8rem', fontWeight: 700, color: '#09090b' }}>
                {user?.name}
              </h1>
              {isDoctor && (
                <span style={{ background: 'oklch(0.97 0.02 150)', color: 'oklch(0.40 0.12 150)', border: '1px solid oklch(0.88 0.08 150)', borderRadius: '999px', padding: '3px 10px', fontSize: '0.75rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <ShieldCheck size={13} /> Doctor
                </span>
              )}
            </div>
            <p style={{ color: '#71717a', fontSize: '0.9375rem' }}>
              {user?.email} · <span style={{ textTransform: 'capitalize', fontWeight: 500 }}>{user?.role}</span>
            </p>
          </div>
        </div>

        {/* Tab Navigation */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '28px', borderBottom: '1px solid #e4e4e7', overflowX: 'auto', paddingBottom: '2px' }}>
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '10px 18px',
                border: 'none',
                background: 'none',
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: '0.9rem',
                color: activeTab === id ? 'oklch(0.55 0.24 280)' : '#71717a',
                borderBottom: `2.5px solid ${activeTab === id ? 'oklch(0.55 0.24 280)' : 'transparent'}`,
                marginBottom: '-1px',
                whiteSpace: 'nowrap',
              }}
            >
              <Icon size={15} /> {label}
            </button>
          ))}
        </div>

        {/* Tab 1: Basic Profile */}
        {activeTab === 'profile' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <form onSubmit={hsProfile((d) => profileMutation.mutate(d))} style={{ display: 'flex', flexDirection: 'column', gap: '20px', background: 'white', border: '1px solid #e4e4e7', borderRadius: '16px', padding: '28px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontWeight: 600, fontSize: '0.875rem', color: '#3f3f46', marginBottom: '6px' }}>Full Name</label>
                  <input {...regProfile('name')} className="input-base" />
                </div>
                <div>
                  <label style={{ display: 'block', fontWeight: 600, fontSize: '0.875rem', color: '#3f3f46', marginBottom: '6px' }}>Gender</label>
                  <select {...regProfile('gender')} className="input-base">
                    <option value="">Prefer not to say</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="non-binary">Non-binary</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontWeight: 600, fontSize: '0.875rem', color: '#3f3f46', marginBottom: '6px' }}>Bio</label>
                <textarea {...regProfile('bio')} placeholder="Tell the community a bit about yourself..." className="input-base" rows={3} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontWeight: 600, fontSize: '0.875rem', color: '#3f3f46', marginBottom: '6px' }}>City</label>
                  <input {...regProfile('location.city')} placeholder="Optional" className="input-base" />
                </div>
                <div>
                  <label style={{ display: 'block', fontWeight: 600, fontSize: '0.875rem', color: '#3f3f46', marginBottom: '6px' }}>Age</label>
                  <input {...regProfile('age')} type="number" min="0" max="120" placeholder="Optional" className="input-base" />
                </div>
              </div>

              <button type="submit" disabled={profileMutation.isPending} className="btn btn-primary" style={{ alignSelf: 'flex-start', padding: '10px 24px' }}>
                {profileMutation.isPending ? <Loader2 size={15} className="spin" /> : <Check size={15} />} Save Basic Profile
              </button>
            </form>
          </motion.div>
        )}

        {/* Tab 2: Health Info */}
        {activeTab === 'health' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <form onSubmit={hsProfile((d) => profileMutation.mutate(d))} style={{ display: 'flex', flexDirection: 'column', gap: '20px', background: 'white', border: '1px solid #e4e4e7', borderRadius: '16px', padding: '28px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontWeight: 600, fontSize: '0.875rem', color: '#3f3f46', marginBottom: '6px' }}>Blood Group</label>
                  <select {...regProfile('bloodGroup')} className="input-base">
                    <option value="">Select Blood Group</option>
                    {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontWeight: 600, fontSize: '0.875rem', color: '#3f3f46', marginBottom: '6px' }}>Known Allergies (comma separated)</label>
                  <input {...regProfile('knownAllergies')} placeholder="Penicillin, Peanuts, Pollen" className="input-base" />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontWeight: 600, fontSize: '0.875rem', color: '#3f3f46', marginBottom: '6px' }}>Existing Medical Conditions (comma separated)</label>
                <input {...regProfile('medicalConditions')} placeholder="Asthma, Hypertension, Migraines" className="input-base" />
              </div>

              <div style={{ borderTop: '1px solid #f4f4f5', paddingTop: '18px' }}>
                <h3 style={{ fontFamily: 'Fraunces, serif', fontSize: '1.05rem', fontWeight: 700, color: '#09090b', marginBottom: '12px' }}>
                  Emergency Contact (Optional)
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                  <input {...regProfile('emergencyContact.name')} placeholder="Contact Name" className="input-base" />
                  <input {...regProfile('emergencyContact.phone')} placeholder="Phone Number" className="input-base" />
                  <input {...regProfile('emergencyContact.relation')} placeholder="Relation (e.g. Spouse)" className="input-base" />
                </div>
              </div>

              <button type="submit" disabled={profileMutation.isPending} className="btn btn-primary" style={{ alignSelf: 'flex-start', padding: '10px 24px' }}>
                {profileMutation.isPending ? <Loader2 size={15} className="spin" /> : <Check size={15} />} Save Health Profile
              </button>
            </form>
          </motion.div>
        )}

        {/* Tab 3: Doctor Profile */}
        {activeTab === 'doctor' && isDoctor && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <form onSubmit={hsDoc((d) => doctorMutation.mutate(d))} style={{ display: 'flex', flexDirection: 'column', gap: '20px', background: 'white', border: '1px solid #e4e4e7', borderRadius: '16px', padding: '28px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontWeight: 600, fontSize: '0.875rem', color: '#3f3f46', marginBottom: '6px' }}>Specialty</label>
                  <input {...regDoc('specialty')} placeholder="Cardiology, General Medicine..." className="input-base" />
                </div>
                <div>
                  <label style={{ display: 'block', fontWeight: 600, fontSize: '0.875rem', color: '#3f3f46', marginBottom: '6px' }}>Qualification</label>
                  <input {...regDoc('qualification')} placeholder="MD, MBBS, DO" className="input-base" />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontWeight: 600, fontSize: '0.875rem', color: '#3f3f46', marginBottom: '6px' }}>Hospital / Clinic</label>
                  <input {...regDoc('institution')} placeholder="City General Hospital" className="input-base" />
                </div>
                <div>
                  <label style={{ display: 'block', fontWeight: 600, fontSize: '0.875rem', color: '#3f3f46', marginBottom: '6px' }}>Years of Experience</label>
                  <input {...regDoc('yearsOfExperience')} type="number" min="0" className="input-base" />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontWeight: 600, fontSize: '0.875rem', color: '#3f3f46', marginBottom: '6px' }}>Languages Spoken (comma separated)</label>
                <input {...regDoc('languages')} placeholder="English, Spanish, Hindi" className="input-base" />
              </div>

              <div style={{ border: '1.5px dashed #e4e4e7', borderRadius: '14px', padding: '20px', textAlign: 'center', background: '#fafafa' }}>
                <Upload size={24} style={{ color: 'oklch(0.40 0.14 150)', margin: '0 auto 8px' }} />
                <div style={{ fontWeight: 600, color: '#09090b', fontSize: '0.9rem' }}>Upload Medical License / Certificate</div>
                <p style={{ fontSize: '0.78rem', color: '#71717a', marginBottom: '12px' }}>Upload document for doctor verification badge approval.</p>
                {doctor?.certificateDocument?.url && (
                  <div style={{ fontSize: '0.8rem', color: 'oklch(0.40 0.14 150)', fontWeight: 600, marginBottom: '8px' }}>
                    ✓ Certificate currently uploaded
                  </div>
                )}
                <label className="btn btn-secondary" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontSize: '0.8125rem' }}>
                  {uploadingCertificate ? <Loader2 size={14} className="spin" /> : <FileText size={14} />} Select File
                  <input type="file" accept="image/*,.pdf" onChange={handleCertificateChange} style={{ display: 'none' }} />
                </label>
              </div>

              <button type="submit" disabled={doctorMutation.isPending} className="btn btn-primary" style={{ alignSelf: 'flex-start', padding: '10px 24px', background: 'oklch(0.40 0.14 150)', borderColor: 'oklch(0.40 0.14 150)' }}>
                {doctorMutation.isPending ? <Loader2 size={15} className="spin" /> : <Check size={15} />} Save Doctor Profile
              </button>
            </form>
          </motion.div>
        )}

        {/* Tab 4: Privacy */}
        {activeTab === 'privacy' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ background: 'white', border: '1px solid #e4e4e7', borderRadius: '16px', padding: '28px' }}>
            <p style={{ color: '#71717a', marginBottom: '24px' }}>Control how your information is shared with the community.</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {[
                { key: 'privacySettings.allowSimilarMatching', label: 'Allow AI similarity matching', desc: 'Your anonymized journal data is used to find similar journeys for others' },
                { key: 'privacySettings.anonymousPosting', label: 'Post anonymously by default', desc: 'New posts and comments will be anonymous unless changed' },
                { key: 'privacySettings.showAge', label: 'Show age on profile', desc: 'Your age will be visible to community members' },
                { key: 'privacySettings.showGender', label: 'Show gender on profile', desc: 'Your gender will be visible to community members' },
              ].map(({ key, label, desc }) => (
                <div key={key} style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '20px', padding: '16px', background: '#fafafa', border: '1px solid #e4e4e7', borderRadius: '12px' }}>
                  <div>
                    <div style={{ fontWeight: 600, color: '#3f3f46', marginBottom: '4px' }}>{label}</div>
                    <div style={{ fontSize: '0.8125rem', color: '#a1a1aa' }}>{desc}</div>
                  </div>
                  <input type="checkbox" defaultChecked={user?.privacySettings?.[key.split('.')[1]]} onChange={(e) => profileMutation.mutate({ [key]: e.target.checked })} style={{ width: '18px', height: '18px', accentColor: 'oklch(0.55 0.24 280)', flexShrink: 0, marginTop: '2px' }} />
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Tab 5: Password */}
        {activeTab === 'password' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ background: 'white', border: '1px solid #e4e4e7', borderRadius: '16px', padding: '28px' }}>
            <AnimatePresence>
              {pwdError && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  style={{
                    background: '#fef2f2',
                    border: '1px solid #fecaca',
                    borderRadius: '12px',
                    padding: '12px 16px',
                    marginBottom: '20px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    color: '#991b1b',
                    fontSize: '0.875rem',
                    fontWeight: 500,
                  }}
                >
                  <AlertCircle size={18} style={{ color: '#dc2626', flexShrink: 0 }} />
                  {pwdError}
                </motion.div>
              )}
            </AnimatePresence>

            <form onSubmit={hsPwd((d) => { setPwdError(''); pwdMutation.mutate(d); })} style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '420px' }}>
              <div>
                <label style={{ display: 'block', fontWeight: 600, fontSize: '0.875rem', color: '#3f3f46', marginBottom: '6px' }}>Current Password</label>
                <input
                  {...regPwd('currentPassword', { required: true })}
                  type="password"
                  placeholder="••••••••"
                  className="input-base"
                  autoComplete="current-password"
                  style={{ borderColor: pwdError ? '#ef4444' : undefined }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontWeight: 600, fontSize: '0.875rem', color: '#3f3f46', marginBottom: '6px' }}>New Password</label>
                <input
                  {...regPwd('newPassword', { required: true, minLength: 8 })}
                  type="password"
                  placeholder="8+ characters"
                  className="input-base"
                  autoComplete="new-password"
                />
                <PasswordStrengthMeter password={newPasswordValue} />
              </div>

              <button type="submit" disabled={pwdMutation.isPending} className="btn btn-primary" style={{ alignSelf: 'flex-start', padding: '10px 24px', marginTop: '6px' }}>
                {pwdMutation.isPending ? <Loader2 size={15} className="spin" /> : 'Change password'}
              </button>
            </form>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}

import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { postsApi } from '../../api';
import { Plus, X, Loader2, ArrowLeft, Users, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const schema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters').max(300),
  content: z.string().min(20, 'Please share at least 20 characters').max(10000),
  symptoms: z.array(z.object({ value: z.string().min(1) })),
  category: z.enum(['symptom_question','recovery_story','doctor_experience','treatment_experience','seeking_similar','general']),
  status: z.enum(['active','managing','recovered','chronic','ongoing','unknown']),
  isAnonymous: z.boolean(),
  tags: z.string().optional(),
});

const CATEGORIES = [
  { value: 'symptom_question',    label: 'Symptom Question' },
  { value: 'recovery_story',      label: 'Recovery Story' },
  { value: 'doctor_experience',   label: 'Doctor Experience' },
  { value: 'treatment_experience',label: 'Treatment Experience' },
  { value: 'seeking_similar',     label: 'Seeking Similar' },
  { value: 'general',             label: 'General' },
];

const NewPostPage = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [symptomInput, setSymptomInput] = useState('');
  const [emergencyDetected, setEmergencyDetected] = useState(false);

  const { register, handleSubmit, control, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { title:'', content:'', symptoms:[], category:'general', status:'unknown', isAnonymous:true, tags:'' },
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'symptoms' });

  const mutation = useMutation({
    mutationFn: (data) => postsApi.create({
      ...data,
      symptoms: data.symptoms.map(s => s.value),
      tags: data.tags ? data.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
    }),
    onSuccess: (res) => {
      setEmergencyDetected(res.data.data.emergencyDetected);
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      toast.success('Post shared with the community');
      navigate(`/community/${res.data.data.post._id}`);
    },
    onError: (err) => toast.error(err?.response?.data?.message || 'Failed to create post'),
  });

  const addSymptom = () => {
    const val = symptomInput.trim();
    if (val) { append({ value: val }); setSymptomInput(''); }
  };

  return (
    <div style={{ maxWidth: '680px', margin: '0 auto', padding: '40px 24px' }}>
      <Link to="/community" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#71717a', textDecoration: 'none', fontSize: '0.875rem', marginBottom: '28px' }}>
        <ArrowLeft size={15} /> Community
      </Link>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
          <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'oklch(0.97 0.02 280)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Users size={22} style={{ color: 'oklch(0.55 0.24 280)' }} />
          </div>
          <h1 style={{ fontFamily: 'Fraunces, serif', fontSize: '2rem', fontWeight: 700, color: '#09090b' }}>Share Your Experience</h1>
        </div>
        <p style={{ color: '#71717a', marginBottom: '36px' }}>Your story may help someone else feel less alone. All posts are optional anonymous.</p>

        {/* Disclaimer */}
        <div style={{ background: 'oklch(0.97 0.02 280)', border: '1px solid oklch(0.86 0.10 280 / 0.5)', borderRadius: '12px', padding: '14px 16px', marginBottom: '28px', display: 'flex', gap: '10px' }}>
          <AlertCircle size={18} style={{ color: 'oklch(0.55 0.24 280)', flexShrink: 0, marginTop: '1px' }} />
          <p style={{ fontSize: '0.875rem', color: 'oklch(0.47 0.26 280)', lineHeight: 1.6 }}>
            <strong>Reminder:</strong> Symptom Circle is not a medical platform. Please do not share personal identifiable information and do not seek or provide diagnoses. Always consult a healthcare professional.
          </p>
        </div>

        <form onSubmit={handleSubmit(d => mutation.mutate(d))} style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
          {/* Category */}
          <div>
            <label style={{ display: 'block', fontWeight: 600, fontSize: '0.9375rem', color: '#3f3f46', marginBottom: '8px' }}>Category</label>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {CATEGORIES.map(cat => {
                return (
                  <label key={cat.value} style={{ cursor: 'pointer' }}>
                    <input {...register('category')} type="radio" value={cat.value} style={{ display: 'none' }} />
                    <span style={{ display: 'inline-block', padding: '6px 14px', borderRadius: '999px', border: '1.5px solid #e4e4e7', fontSize: '0.8125rem', fontWeight: 500, cursor: 'pointer', userSelect: 'none' }}>{cat.label}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Title */}
          <div>
            <label style={{ display: 'block', fontWeight: 600, fontSize: '0.9375rem', color: '#3f3f46', marginBottom: '8px' }}>Title *</label>
            <input {...register('title')} placeholder="What's your experience about?" className="input-base" />
            {errors.title && <p style={{ color: 'oklch(0.58 0.22 15)', fontSize: '0.8125rem', marginTop: '4px' }}>{errors.title.message}</p>}
          </div>

          {/* Content */}
          <div>
            <label style={{ display: 'block', fontWeight: 600, fontSize: '0.9375rem', color: '#3f3f46', marginBottom: '8px' }}>Your Experience *</label>
            <textarea {...register('content')} placeholder="Share what you experienced, what helped, what didn't, and what happened next..." className="input-base" rows={6} style={{ resize: 'vertical' }} />
            {errors.content && <p style={{ color: 'oklch(0.58 0.22 15)', fontSize: '0.8125rem', marginTop: '4px' }}>{errors.content.message}</p>}
          </div>

          {/* Symptoms */}
          <div>
            <label style={{ display: 'block', fontWeight: 600, fontSize: '0.9375rem', color: '#3f3f46', marginBottom: '8px' }}>Related Symptoms</label>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
              <input value={symptomInput} onChange={e => setSymptomInput(e.target.value)} onKeyDown={e => { if (e.key==='Enter'){e.preventDefault();addSymptom();} }} placeholder="Add symptoms..." className="input-base" style={{ flex: 1 }} />
              <button type="button" onClick={addSymptom} className="btn btn-secondary" style={{ padding: '10px 14px' }}><Plus size={15} /></button>
            </div>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {fields.map((f, idx) => (
                <span key={f.id} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '5px 12px', background: 'oklch(0.97 0.02 280)', border: '1px solid oklch(0.86 0.10 280)', borderRadius: '999px', fontSize: '0.875rem', color: 'oklch(0.47 0.26 280)', fontWeight: 500 }}>
                  {f.value}<button type="button" onClick={() => remove(idx)} style={{ background:'none',border:'none',cursor:'pointer',color:'oklch(0.65 0.20 280)',padding:0,display:'flex' }}><X size={13}/></button>
                </span>
              ))}
            </div>
          </div>

          {/* Status + Anonymous */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontWeight: 600, fontSize: '0.9375rem', color: '#3f3f46', marginBottom: '8px' }}>Your Status</label>
              <select {...register('status')} className="input-base" style={{ cursor: 'pointer' }}>
                <option value="unknown">Prefer not to say</option>
                <option value="active">Still figuring it out</option>
                <option value="managing">In treatment</option>
                <option value="recovered">Recovered</option>
                <option value="chronic">Managing chronically</option>
                <option value="ongoing">Monitoring</option>
              </select>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', padding: '10px 14px', border: '1px solid #e4e4e7', borderRadius: '10px' }}>
                <input type="checkbox" {...register('isAnonymous')} style={{ width:'18px', height:'18px', accentColor:'oklch(0.55 0.24 280)' }} />
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.875rem', color: '#3f3f46' }}>Post anonymously</div>
                  <div style={{ fontSize: '0.75rem', color: '#a1a1aa' }}>Your name won't show</div>
                </div>
              </label>
            </div>
          </div>

          <motion.button type="submit" disabled={mutation.isPending} whileTap={{ scale: 0.97 }} className="btn btn-primary" style={{ padding: '14px', fontSize: '1rem' }}>
            {mutation.isPending ? <><Loader2 size={18} /> Sharing...</> : 'Share with community'}
          </motion.button>
        </form>
      </motion.div>
    </div>
  );
};

export default NewPostPage;

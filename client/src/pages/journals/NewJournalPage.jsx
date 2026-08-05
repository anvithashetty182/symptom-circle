import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { journalsApi } from '../../api';
import { Plus, X, Loader2, BookOpen, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

const schema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(200),
  primarySymptoms: z.array(z.object({ value: z.string().min(1) })).min(1, 'Add at least one symptom'),
  status: z.enum(['active', 'managing', 'recovered', 'chronic', 'ongoing']),
  isPublic: z.boolean(),
  isAnonymous: z.boolean(),
  tags: z.string().optional(),
});

const NewJournalPage = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [symptomInput, setSymptomInput] = useState('');

  const { register, handleSubmit, control, watch, setValue, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { title: '', primarySymptoms: [], status: 'active', isPublic: false, isAnonymous: true, tags: '' },
  });

  const { fields: symptomFields, append, remove } = useFieldArray({ control, name: 'primarySymptoms' });
  const isPublic = watch('isPublic');

  const mutation = useMutation({
    mutationFn: (data) => {
      const payload = {
        ...data,
        primarySymptoms: data.primarySymptoms.map(s => s.value),
        tags: data.tags ? data.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
      };
      return journalsApi.create(payload);
    },
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['my-journals'] });
      toast.success('Journal created!');
      navigate(`/journals/${res.data.data.journal._id}`);
    },
    onError: (err) => toast.error(err?.response?.data?.message || 'Failed to create journal'),
  });

  const addSymptom = () => {
    const val = symptomInput.trim();
    if (!val) return;
    append({ value: val });
    setSymptomInput('');
  };

  return (
    <div style={{ maxWidth: '700px', margin: '0 auto', padding: '40px 24px' }}>
      <Link to="/journals" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#71717a', textDecoration: 'none', fontSize: '0.875rem', marginBottom: '28px' }}>
        <ArrowLeft size={15} /> Back to journals
      </Link>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '8px' }}>
          <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'oklch(0.97 0.02 280)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <BookOpen size={22} style={{ color: 'oklch(0.55 0.24 280)' }} />
          </div>
          <h1 style={{ fontFamily: 'Fraunces, serif', fontSize: '2rem', fontWeight: 700, color: '#09090b' }}>Start a New Journal</h1>
        </div>
        <p style={{ color: '#71717a', marginBottom: '36px' }}>Document your health journey. Add timeline entries as things evolve.</p>

        <form onSubmit={handleSubmit(data => mutation.mutate(data))} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Title */}
          <div>
            <label style={{ display: 'block', fontWeight: 600, fontSize: '0.9375rem', color: '#3f3f46', marginBottom: '8px' }}>Journal Title *</label>
            <input {...register('title')} placeholder="e.g. My headache and fatigue journey" className="input-base" />
            {errors.title && <p style={{ color: 'oklch(0.58 0.22 15)', fontSize: '0.8125rem', marginTop: '4px' }}>{errors.title.message}</p>}
          </div>

          {/* Symptoms */}
          <div>
            <label style={{ display: 'block', fontWeight: 600, fontSize: '0.9375rem', color: '#3f3f46', marginBottom: '8px' }}>Primary Symptoms * <span style={{ fontWeight: 400, color: '#a1a1aa', fontSize: '0.8125rem' }}>(helps AI find similar journeys)</span></label>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
              <input
                value={symptomInput}
                onChange={e => setSymptomInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSymptom(); } }}
                placeholder="Type a symptom and press Enter"
                className="input-base"
                style={{ flex: 1 }}
              />
              <button type="button" onClick={addSymptom} className="btn btn-secondary" style={{ padding: '10px 16px', flexShrink: 0 }}>
                <Plus size={16} />
              </button>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              <AnimatePresence>
                {symptomFields.map((field, idx) => (
                  <motion.span key={field.id} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.8, opacity: 0 }} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '6px 12px', background: 'oklch(0.97 0.02 280)', border: '1px solid oklch(0.86 0.10 280)', borderRadius: '999px', fontSize: '0.875rem', color: 'oklch(0.47 0.26 280)', fontWeight: 500 }}>
                    {field.value}
                    <button type="button" onClick={() => remove(idx)} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', color: 'oklch(0.65 0.20 280)', padding: 0 }}>
                      <X size={13} />
                    </button>
                  </motion.span>
                ))}
              </AnimatePresence>
            </div>
            {errors.primarySymptoms && <p style={{ color: 'oklch(0.58 0.22 15)', fontSize: '0.8125rem', marginTop: '8px' }}>{errors.primarySymptoms.message}</p>}
          </div>

          {/* Status */}
          <div>
            <label style={{ display: 'block', fontWeight: 600, fontSize: '0.9375rem', color: '#3f3f46', marginBottom: '8px' }}>Current Status</label>
            <select {...register('status')} className="input-base" style={{ cursor: 'pointer' }}>
              <option value="active">Active — still figuring things out</option>
              <option value="managing">Managing — treatment underway</option>
              <option value="recovered">Recovered — feeling better</option>
              <option value="chronic">Chronic — living with it</option>
              <option value="ongoing">Ongoing — monitoring</option>
            </select>
          </div>

          {/* Tags */}
          <div>
            <label style={{ display: 'block', fontWeight: 600, fontSize: '0.9375rem', color: '#3f3f46', marginBottom: '8px' }}>Tags <span style={{ fontWeight: 400, color: '#a1a1aa', fontSize: '0.8125rem' }}>(comma separated)</span></label>
            <input {...register('tags')} placeholder="migraine, neurologist, chronic-pain" className="input-base" />
          </div>

          {/* Visibility */}
          <div style={{ background: '#fafafa', border: '1px solid #e4e4e7', borderRadius: '14px', padding: '20px' }}>
            <h3 style={{ fontWeight: 700, fontSize: '0.9375rem', color: '#3f3f46', marginBottom: '16px' }}>Privacy Settings</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
                <input type="checkbox" {...register('isPublic')} style={{ width: '18px', height: '18px', accentColor: 'oklch(0.55 0.24 280)' }} />
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem', color: '#3f3f46' }}>Share with community</div>
                  <div style={{ fontSize: '0.8125rem', color: '#a1a1aa' }}>Allows AI matching and community insights</div>
                </div>
              </label>
              {isPublic && (
                <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', paddingLeft: '28px' }}>
                  <input type="checkbox" {...register('isAnonymous')} style={{ width: '18px', height: '18px', accentColor: 'oklch(0.55 0.24 280)' }} />
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem', color: '#3f3f46' }}>Post anonymously</div>
                    <div style={{ fontSize: '0.8125rem', color: '#a1a1aa' }}>Your name won't appear</div>
                  </div>
                </label>
              )}
            </div>
          </div>

          <motion.button type="submit" disabled={mutation.isPending} whileTap={{ scale: 0.98 }} className="btn btn-primary" style={{ padding: '14px', fontSize: '1rem', width: '100%' }}>
            {mutation.isPending ? <><Loader2 size={18} /> Creating...</> : 'Create Journal'}
          </motion.button>
        </form>
      </motion.div>
    </div>
  );
};

export default NewJournalPage;

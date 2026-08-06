'use strict';

/**
 * Symptom Circle — Database Seed Script
 *
 * Rules enforced:
 *  - Uses Mongoose models only (no raw insertMany bypassing validation)
 *  - All required fields populated; no invented fields
 *  - Relationships built from real returned ObjectIds
 *  - Pre-save hooks (password hashing) run normally via Model.create()
 *  - Embeddings generated via generateJournalEmbedding (fire-and-forget, fails gracefully)
 *  - commentCount on Post kept in sync manually after Comment inserts
 */

const mongoose = require('mongoose');
const dotenv   = require('dotenv');
const path     = require('path');

dotenv.config({ path: path.join(__dirname, '../../.env') });

// ── Models ───────────────────────────────────────────────────────────────────
const User         = require('../models/User');
const Journal      = require('../models/Journal');
const Post         = require('../models/Post');
const Comment      = require('../models/Comment');
const Doctor       = require('../models/Doctor');
const Notification = require('../models/Notification');
const AuditLog     = require('../models/AuditLog');

// ── Services (for embedding — graceful fallback if AI unavailable) ────────────
const { generateJournalEmbedding } = require('../services/journal.service');

const logger = require('./logger');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/symptom_circle';

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────
const daysAgo = (n) => new Date(Date.now() - n * 24 * 60 * 60 * 1000);

// ─────────────────────────────────────────────────────────────────────────────
// Main Seed Function
// ─────────────────────────────────────────────────────────────────────────────
const seedData = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    logger.info('✅ Connected to MongoDB for seeding…');

    // ── 0. Clear all collections ────────────────────────────────────────────
    await Promise.all([
      User.deleteMany({}),
      Journal.deleteMany({}),
      Post.deleteMany({}),
      Comment.deleteMany({}),
      Doctor.deleteMany({}),
      Notification.deleteMany({}),
      AuditLog.deleteMany({}),
    ]);
    logger.info('🗑️  Cleared existing data.');

    // ── 1. Users ────────────────────────────────────────────────────────────
    // NOTE: isEmailVerified (not isVerified) — matches User schema exactly.
    //       password hashing happens in pre-save hook.

    const adminUser = await User.create({
      name: 'Admin Moderator',
      email: 'admin@symptomcircle.org',
      password: 'Password123!',
      role: 'admin',
      isEmailVerified: true,
      bio: 'Symptom Circle Lead Safety & Moderation Administrator.',
      location: { city: 'San Francisco', country: 'USA' },
      onboardingCompleted: true,
    });

    const doctorUser = await User.create({
      name: 'Dr. Sarah Jenkins',
      email: 'dr.jenkins@symptomcircle.org',
      password: 'Password123!',
      role: 'doctor',
      isEmailVerified: true,
      bio: 'Board-Certified Neurologist specialising in chronic migraine and post-viral fatigue.',
      location: { city: 'Boston', country: 'USA' },
      age: 42,
      gender: 'female',
      onboardingCompleted: true,
    });

    const patient1 = await User.create({
      name: 'Alex Rivera',
      email: 'alex@example.com',
      password: 'Password123!',
      role: 'patient',
      isEmailVerified: true,
      bio: 'Navigating long-term post-viral fatigue and brain fog. Pacing advocate.',
      location: { city: 'Austin', country: 'USA' },
      age: 31,
      gender: 'non-binary',
      onboardingCompleted: true,
      privacySettings: {
        showAge: false,
        showGender: false,
        allowSimilarMatching: true,
        anonymousPosting: true,
      },
    });

    const patient2 = await User.create({
      name: 'Elena Rostova',
      email: 'elena@example.com',
      password: 'Password123!',
      role: 'patient',
      isEmailVerified: true,
      bio: 'Sharing my recovery from vestibular neuritis — there is hope!',
      location: { city: 'London', country: 'UK' },
      age: 28,
      gender: 'female',
      onboardingCompleted: true,
    });

    const patient3 = await User.create({
      name: 'Marcus Obi',
      email: 'marcus@example.com',
      password: 'Password123!',
      role: 'patient',
      isEmailVerified: true,
      bio: 'Living with fibromyalgia and trying to find what works.',
      location: { city: 'Lagos', country: 'Nigeria' },
      age: 36,
      gender: 'male',
      onboardingCompleted: true,
    });

    logger.info('👤 Users created.');

    // ── 2. Doctor verification record ────────────────────────────────────────
    // Required fields: user, specialty, licenseNumber
    await Doctor.create({
      user: doctorUser._id,
      specialty: 'Neurology & Headache Medicine',
      licenseNumber: 'MD-99482-CA',
      institution: 'Stanford Medical Center',
      yearsOfExperience: 14,
      bio: 'Specialising in post-viral syndromes, chronic migraine, and autonomic disorders.',
      verificationStatus: 'approved',
      verifiedBy: adminUser._id,
      verifiedAt: daysAgo(60),
      isActive: true,
    });

    logger.info('🩺 Doctor record created.');

    // ── 3. Journals ──────────────────────────────────────────────────────────
    // IMPORTANT: journalEntrySchema requires:
    //   type  (enum)  — required
    //   title         — required
    //   description   — required
    //
    // symptomEntrySchema (entries[].symptoms[]) requires:
    //   symptom  — required, String
    //   severity — required, Number 1-10

    const journal1 = await Journal.create({
      user: patient1._id,
      title: 'Post-Viral Fatigue & Brain Fog Recovery',
      primarySymptoms: ['fatigue', 'brain fog', 'post-exertional malaise', 'headache'],
      status: 'managing',
      isPublic: true,
      isAnonymous: true,
      tags: ['long-covid', 'fatigue', 'pacing', 'brain-fog'],
      startDate: daysAgo(90),
      entries: [
        {
          type: 'symptom',
          title: 'Severe afternoon crash after light activity',
          description: 'Felt okay in the morning, but after a 20-minute walk experienced severe heaviness in limbs and inability to focus for the rest of the day.',
          symptoms: [
            { symptom: 'fatigue', severity: 8, duration: '6 hours', bodyLocation: 'whole body', notes: 'Triggered by 20-min walk' },
            { symptom: 'brain fog', severity: 7, duration: '4 hours', bodyLocation: 'head', notes: 'Could not follow simple sentences' },
          ],
          mood: 2,
          date: daysAgo(80),
        },
        {
          type: 'doctor_visit',
          title: 'Neurologist Consult & Routine Labs',
          description: 'Doctor suggested strict heart-rate pacing. Blood work ordered: B12, Ferritin, Thyroid panel — all returned within normal range.',
          doctorName: 'Dr. Sarah Jenkins',
          facility: 'Stanford Medical Center',
          mood: 3,
          date: daysAgo(60),
        },
        {
          type: 'treatment',
          title: 'Started Heart-Rate Pacing Strategy',
          description: 'Keeping HR below 110 BPM throughout day. Noticed ~30% reduction in crash frequency over the first two weeks.',
          symptoms: [
            { symptom: 'fatigue', severity: 5, duration: '2 hours', notes: 'Improved since pacing' },
          ],
          mood: 4,
          date: daysAgo(30),
        },
        {
          type: 'note',
          title: 'Weekly check-in — slow progress',
          description: 'Energy envelope is expanding gradually. Still crashing after social events but physical crashes are less severe.',
          mood: 3,
          date: daysAgo(7),
        },
      ],
    });

    const journal2 = await Journal.create({
      user: patient2._id,
      title: 'Vestibular Neuritis Recovery Journey',
      primarySymptoms: ['dizziness', 'vertigo', 'nausea', 'unsteadiness'],
      status: 'recovered',
      isPublic: true,
      isAnonymous: false,
      tags: ['vertigo', 'vestibular-rehab', 'recovery', 'vrt'],
      startDate: daysAgo(120),
      endDate: daysAgo(10),
      entries: [
        {
          type: 'symptom',
          title: 'Sudden onset room-spinning vertigo',
          description: 'Woke up with intense spinning sensation, nystagmus, and severe nausea. Could not stand unaided.',
          symptoms: [
            { symptom: 'vertigo', severity: 9, duration: 'constant', bodyLocation: 'inner ear / head', notes: 'Onset overnight' },
            { symptom: 'nausea', severity: 8, duration: '12 hours', notes: 'Vomited twice' },
          ],
          mood: 1,
          date: daysAgo(120),
        },
        {
          type: 'diagnosis',
          title: 'Diagnosed with Vestibular Neuritis',
          description: 'ENT confirmed right-side vestibular nerve inflammation. Prescribed short course of steroids and referred to vestibular rehabilitation therapy (VRT).',
          doctorName: 'Dr. Patel',
          facility: 'Royal London Hospital',
          diagnosis: 'Vestibular Neuritis (right-sided)',
          medications: [{ name: 'Prednisone', dosage: '60mg', frequency: 'Once daily, tapering' }],
          date: daysAgo(115),
        },
        {
          type: 'treatment',
          title: 'Started Vestibular Rehabilitation Therapy',
          description: 'Daily gaze-stability exercises, Epley manoeuvre, and balance board training. Initially caused nausea but gradually improving.',
          symptoms: [
            { symptom: 'dizziness', severity: 6, duration: '2 hours post-exercise', notes: 'Provoked by exercises' },
          ],
          mood: 3,
          date: daysAgo(100),
        },
        {
          type: 'recovery',
          title: 'Full Balance Compensation Achieved',
          description: 'After 10 weeks of daily VRT, balance is back to 95%. No more spontaneous spinning. Officially marking this as recovered!',
          symptoms: [
            { symptom: 'mild unsteadiness', severity: 2, duration: '30 minutes', notes: 'Only on tired days' },
          ],
          mood: 5,
          date: daysAgo(10),
        },
      ],
    });

    const journal3 = await Journal.create({
      user: patient3._id,
      title: 'Fibromyalgia — Tracking Flares & Triggers',
      primarySymptoms: ['widespread pain', 'fatigue', 'sleep disruption', 'cognitive fog'],
      status: 'chronic',
      isPublic: true,
      isAnonymous: true,
      tags: ['fibromyalgia', 'chronic-pain', 'sleep', 'flares'],
      startDate: daysAgo(180),
      entries: [
        {
          type: 'symptom',
          title: 'Full body flare — stress triggered',
          description: 'Had a stressful week at work. By Friday whole-body pain was 8/10. Could not sleep more than 3 hours.',
          symptoms: [
            { symptom: 'widespread pain', severity: 8, duration: '3 days', bodyLocation: 'full body', triggers: ['stress', 'poor sleep'], notes: 'Worst flare in 2 months' },
            { symptom: 'sleep disruption', severity: 7, duration: '72 hours', notes: 'Waking every 90 minutes' },
          ],
          mood: 1,
          date: daysAgo(45),
        },
        {
          type: 'treatment',
          title: 'Low-dose Amitriptyline trial',
          description: 'GP started 10mg amitriptyline at night to improve sleep quality. After 3 weeks sleep improved to 6 hrs consistently.',
          medications: [{ name: 'Amitriptyline', dosage: '10mg', frequency: 'Once nightly' }],
          mood: 3,
          date: daysAgo(30),
        },
        {
          type: 'note',
          title: 'Trigger log — month 6',
          description: 'Confirmed triggers: stress, cold weather, poor sleep. Safe activities: gentle swimming, short walks on good days.',
          mood: 3,
          date: daysAgo(5),
        },
      ],
    });

    logger.info('📔 Journals created.');

    // Fire-and-forget embeddings (graceful — uses mock fallback if AI unavailable)
    generateJournalEmbedding(journal1._id, journal1.primarySymptoms).catch(() => {});
    generateJournalEmbedding(journal2._id, journal2.primarySymptoms).catch(() => {});
    generateJournalEmbedding(journal3._id, journal3.primarySymptoms).catch(() => {});

    // ── 4. Community Posts ───────────────────────────────────────────────────
    // category enum: 'symptom_question','recovery_story','doctor_experience',
    //                'treatment_experience','seeking_similar','general'
    // status  enum: 'active','managing','recovered','chronic','ongoing','unknown'

    const post1 = await Post.create({
      author: patient1._id,
      journal: journal1._id,
      title: 'Has anyone experienced brain fog that feels like physical pressure behind the eyes?',
      content: 'I have been dealing with persistent fatigue and a distinct full/pressurised feeling behind my eyes for 2 months. My MRI came back clean. Looking to connect with anyone who has had similar symptoms and found pacing or physical therapy helpful. Does this eventually improve?',
      category: 'seeking_similar',
      symptoms: ['brain fog', 'headache', 'eye pressure', 'fatigue'],
      tags: ['brain-fog', 'fatigue', 'long-covid', 'pem'],
      status: 'managing',
      isAnonymous: true,
      upvotes: [patient2._id, doctorUser._id, patient3._id],
    });

    const post2 = await Post.create({
      author: patient2._id,
      journal: journal2._id,
      title: 'Recovery Story: How Vestibular Rehab cured my constant dizziness after 3 months',
      content: `I want to share my story to give hope to anyone lying in bed with room-spinning dizziness right now.\n\nFor 4 weeks I thought I would never walk straight again. Daily gaze-stability exercises (VRT) retrained my brain to compensate for the damaged nerve signal.\n\nKey milestones:\n• Week 1–2: Exercises provoked nausea but stick with it\n• Week 4–6: Balance improved 40%, could walk unaided outdoors\n• Week 10: 95% recovered, cleared by physio\n\nDon't lose hope. The brain is remarkable at compensating!`,
      category: 'recovery_story',
      symptoms: ['dizziness', 'vertigo', 'unsteadiness'],
      tags: ['vestibular-neuritis', 'vertigo', 'recovery', 'vrt'],
      status: 'recovered',
      isAnonymous: false,
      upvotes: [patient1._id, adminUser._id, patient3._id, doctorUser._id],
      isFeatured: true,
    });

    const post3 = await Post.create({
      author: doctorUser._id,
      title: 'Doctor Insights: Distinguishing Acute Fatigue from Post-Exertional Malaise (PEM)',
      content: `As a neurologist I frequently see patients confuse general tiredness with PEM.\n\nPEM is characterised by a *delayed* worsening of symptoms — typically 12–48 hours after minimal mental or physical effort. Key differentiators:\n\n1. Delayed onset (not immediate tiredness)\n2. Disproportionate to activity level\n3. Does NOT improve with rest alone\n4. Can affect cognition, pain, and autonomic function simultaneously\n\nUnderstanding this difference is critical for energy management. Heart-rate pacing (staying below anaerobic threshold) remains the most evidence-backed strategy currently available.`,
      category: 'doctor_experience',
      symptoms: ['fatigue', 'post-exertional malaise'],
      tags: ['pem', 'long-covid', 'fatigue', 'pacing'],
      status: 'ongoing',
      isAnonymous: false,
      upvotes: [patient1._id, patient2._id, adminUser._id, patient3._id],
      isFeatured: true,
      isPinned: true,
    });

    const post4 = await Post.create({
      author: patient3._id,
      title: 'Anyone tried low-dose Naltrexone (LDN) for fibromyalgia pain?',
      content: 'My rheumatologist mentioned LDN as an off-label option for fibro. I have read some promising small studies but wanted to hear real patient experiences. Did it help with the widespread pain and fatigue? What dose? Any side effects in the first month?',
      category: 'treatment_experience',
      symptoms: ['widespread pain', 'fatigue', 'fibromyalgia'],
      tags: ['fibromyalgia', 'ldn', 'treatment', 'chronic-pain'],
      status: 'chronic',
      isAnonymous: true,
      upvotes: [patient1._id],
    });

    logger.info('📝 Community posts created.');

    // ── 5. Comments (sync commentCount on parent posts) ──────────────────────
    const comment1 = await Comment.create({
      post: post1._id,
      author: doctorUser._id,
      content: 'Eye pressure alongside fatigue can relate to autonomic dysfunction or cervical spine tension triggering occipital discomfort. Glad your MRI was clear — definitely discuss cervical-spine physiotherapy with your GP. Cervicogenic headache is frequently overlooked in post-viral cases.',
      isAnonymous: false,
      upvotes: [patient1._id, patient2._id],
    });

    const comment2 = await Comment.create({
      post: post1._id,
      author: patient2._id,
      content: 'I had that exact same sensation during month 1 of vestibular neuritis. Gentle neck stretches and eye-tracking exercises helped reduce the strain significantly for me. Hang in there — it does get better!',
      isAnonymous: true,
      upvotes: [patient1._id],
    });

    // Reply to comment2
    const comment3 = await Comment.create({
      post: post1._id,
      author: patient1._id,
      content: 'Thank you, this is really reassuring. Did your doctor recommend any specific eye-tracking protocols or did you find resources online?',
      isAnonymous: true,
      parentComment: comment2._id,
    });

    // Update comment2 replies array
    await Comment.findByIdAndUpdate(comment2._id, { $push: { replies: comment3._id } });

    const comment4 = await Comment.create({
      post: post2._id,
      author: patient1._id,
      content: 'This is exactly what I needed to read today. I am 3 weeks into VRT and feeling discouraged — you have given me real hope. Thank you for taking the time to write this up in detail.',
      isAnonymous: true,
      upvotes: [patient2._id, doctorUser._id],
    });

    const comment5 = await Comment.create({
      post: post2._id,
      author: doctorUser._id,
      content: 'Excellent recovery story. From a clinical perspective, neuroplasticity-driven compensation through VRT is well-supported by evidence. Sharing experiences like this helps other patients persist through the difficult early weeks when progress feels invisible.',
      isAnonymous: false,
      upvotes: [patient1._id, patient2._id, patient3._id],
    });

    const comment6 = await Comment.create({
      post: post3._id,
      author: patient1._id,
      content: 'The 24–48 hour delay was the hardest thing for me to accept. I kept thinking I felt fine during exercise, then crashing the next morning and not understanding why. This explanation finally clicked.',
      isAnonymous: true,
      upvotes: [doctorUser._id, patient3._id],
    });

    const comment7 = await Comment.create({
      post: post4._id,
      author: patient3._id,
      content: 'I have been on LDN 4.5mg for 8 months now. First 6 weeks had vivid dreams but that passed. Pain reduced roughly 35%, fatigue improved moderately. Not a cure but meaningful improvement for me. Worth discussing with your rheumatologist.',
      isAnonymous: false,
      upvotes: [patient1._id],
    });

    // Sync commentCount on each post
    await Post.findByIdAndUpdate(post1._id, { commentCount: 3 }); // comment1, comment2, comment3
    await Post.findByIdAndUpdate(post2._id, { commentCount: 2 }); // comment4, comment5
    await Post.findByIdAndUpdate(post3._id, { commentCount: 1 }); // comment6
    await Post.findByIdAndUpdate(post4._id, { commentCount: 1 }); // comment7

    logger.info('💬 Comments created & commentCounts synced.');

    // ── 6. Notifications ─────────────────────────────────────────────────────
    // type enum: 'comment','upvote','similar_found','system',
    //            'doctor_verified','post_featured','welcome','report_resolved'

    await Notification.create([
      {
        recipient: patient1._id,
        type: 'welcome',
        title: 'Welcome to Symptom Circle 💜',
        message: 'You are not alone. Connect, share, and find others on similar journeys.',
        link: '/dashboard',
        isRead: true,
      },
      {
        recipient: patient1._id,
        sender: doctorUser._id,
        type: 'comment',
        title: 'Dr. Sarah Jenkins commented on your post',
        message: 'Eye pressure alongside fatigue can relate to autonomic dysfunction…',
        link: `/community/${post1._id}`,
        isRead: false,
      },
      {
        recipient: patient1._id,
        sender: patient2._id,
        type: 'upvote',
        title: 'Someone upvoted your post',
        message: 'Your post about brain fog and eye pressure received an upvote.',
        link: `/community/${post1._id}`,
        isRead: false,
      },
      {
        recipient: patient1._id,
        type: 'similar_found',
        title: 'We found a similar journey',
        message: 'A community member with fatigue and brain fog has a public journal that matches yours.',
        link: '/journals',
        isRead: false,
      },
      {
        recipient: patient2._id,
        type: 'welcome',
        title: 'Welcome to Symptom Circle 💜',
        message: 'Thank you for sharing your recovery story. It helps thousands of others.',
        link: '/dashboard',
        isRead: true,
      },
      {
        recipient: patient2._id,
        sender: adminUser._id,
        type: 'post_featured',
        title: 'Your post has been featured!',
        message: 'Your recovery story has been featured on the community front page.',
        link: `/community/${post2._id}`,
        isRead: false,
      },
      {
        recipient: patient2._id,
        sender: patient1._id,
        type: 'comment',
        title: 'Someone commented on your recovery story',
        message: 'This is exactly what I needed to read today…',
        link: `/community/${post2._id}`,
        isRead: true,
      },
      {
        recipient: doctorUser._id,
        sender: adminUser._id,
        type: 'doctor_verified',
        title: 'Your account has been verified ✅',
        message: 'Your medical credentials have been reviewed and approved. Your verified badge is now visible.',
        link: '/profile',
        isRead: true,
      },
      {
        recipient: patient3._id,
        type: 'welcome',
        title: 'Welcome to Symptom Circle 💜',
        message: 'A safe space built for your journey. Start by adding your first journal entry.',
        link: '/journals/new',
        isRead: false,
      },
    ]);

    logger.info('🔔 Notifications created.');

    // ── 7. Audit Logs (representative entries) ───────────────────────────────
    await AuditLog.create([
      {
        user: adminUser._id,
        action: 'SEED_COMPLETE',
        resource: 'database',
        severity: 'info',
        metadata: { version: '2.0', collections: ['users', 'journals', 'posts', 'comments', 'doctors', 'notifications'] },
      },
      {
        user: adminUser._id,
        action: 'FEATURE_POST',
        resource: 'Post',
        resourceId: post2._id,
        severity: 'info',
        metadata: { reason: 'High quality recovery story' },
      },
      {
        user: adminUser._id,
        action: 'PIN_POST',
        resource: 'Post',
        resourceId: post3._id,
        severity: 'info',
        metadata: { reason: 'Important educational content from verified doctor' },
      },
    ]);

    logger.info('📋 Audit logs created.');

    // ── Summary ──────────────────────────────────────────────────────────────
    logger.info('');
    logger.info('🎉 ─────────────────────────────────────────');
    logger.info('   Database seeding completed successfully!');
    logger.info('─────────────────────────────────────────────');
    logger.info('   Demo Credentials:');
    logger.info('   Admin  → admin@symptomcircle.org   / Password123!');
    logger.info('   Doctor → dr.jenkins@symptomcircle.org / Password123!');
    logger.info('   User 1 → alex@example.com          / Password123!');
    logger.info('   User 2 → elena@example.com         / Password123!');
    logger.info('   User 3 → marcus@example.com        / Password123!');
    logger.info('─────────────────────────────────────────────');

    process.exit(0);
  } catch (error) {
    logger.error('❌ Seeding failed:', error.message);
    if (error.errors) {
      Object.values(error.errors).forEach((e) => logger.error(`  Validation: ${e.message}`));
    }
    process.exit(1);
  }
};

seedData();

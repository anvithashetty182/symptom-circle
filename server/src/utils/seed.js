const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../../.env') });

const User = require('../models/User');
const Journal = require('../models/Journal');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const Doctor = require('../models/Doctor');
const logger = require('./logger');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/symptom_circle';

const seedData = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    logger.info('Connected to MongoDB for seeding...');

    // Clear existing collections
    await Promise.all([
      User.deleteMany({}),
      Journal.deleteMany({}),
      Post.deleteMany({}),
      Comment.deleteMany({}),
      Doctor.deleteMany({}),
    ]);

    logger.info('Cleared existing database data.');

    // 1. Create Demo Users
    const adminUser = await User.create({
      name: 'Admin Moderator',
      email: 'admin@symptomcircle.org',
      password: 'Password123!',
      role: 'admin',
      isVerified: true,
      bio: 'Symptom Circle Lead Safety & Moderation Administrator.',
    });

    const doctorUser = await User.create({
      name: 'Dr. Sarah Jenkins',
      email: 'dr.jenkins@symptomcircle.org',
      password: 'Password123!',
      role: 'doctor',
      isVerified: true,
      bio: 'Board Certified Neurologist specializing in chronic migraine and fatigue management.',
    });

    const patientUser1 = await User.create({
      name: 'Alex Rivera',
      email: 'alex@example.com',
      password: 'Password123!',
      role: 'patient',
      isVerified: true,
      bio: 'Navigating long-term post-viral fatigue and brain fog.',
    });

    const patientUser2 = await User.create({
      name: 'Elena Rostova',
      email: 'elena@example.com',
      password: 'Password123!',
      role: 'patient',
      isVerified: true,
      bio: 'Sharing my journey recovering from vestibular neuritis.',
    });

    logger.info('Users created.');

    // 2. Create Doctor Verification Record
    await Doctor.create({
      user: doctorUser._id,
      specialty: 'Neurology & Headache Specialist',
      licenseNumber: 'MD-99482-CA',
      institution: 'Stanford Medical Center',
      verificationStatus: 'approved',
      verifiedAt: new Date(),
    });

    logger.info('Doctor record created.');

    // 3. Create Sample Public & Private Journals
    const journal1 = await Journal.create({
      user: patientUser1._id,
      title: 'Post-Viral Fatigue & Brain Fog Recovery',
      primarySymptoms: ['fatigue', 'brain fog', 'post-exertional malaise', 'headache'],
      status: 'managing',
      isPublic: true,
      isAnonymous: true,
      tags: ['long-covid', 'fatigue', 'pacing'],
      entries: [
        {
          type: 'symptom',
          title: 'Severe afternoon crash',
          description: 'Felt okay in the morning, but after a 20-minute walk I experienced severe heaviness in limbs and inability to focus.',
          severity: 8,
          date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        },
        {
          type: 'doctor_visit',
          title: 'Neurologist Consult & Labs',
          description: 'Doctor suggested strict heart-rate pacing and routine blood work (B12, Ferritin, Thyroid). All standard labs came back normal.',
          date: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
        },
        {
          type: 'treatment',
          title: 'Started Heart-Rate Pacing Strategy',
          description: 'Keeping heart rate below 110 BPM throughout the day. Noticed a 30% reduction in crash frequency over 2 weeks.',
          date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        },
      ],
    });

    const journal2 = await Journal.create({
      user: patientUser2._id,
      title: 'Vestibular Neuritis & Dizziness Recovery Journey',
      primarySymptoms: ['dizziness', 'vertigo', 'nausea', 'unsteadiness'],
      status: 'recovered',
      isPublic: true,
      isAnonymous: false,
      tags: ['vertigo', 'vestibular-rehab', 'recovery'],
      entries: [
        {
          type: 'symptom',
          title: 'Sudden onset room-spinning vertigo',
          description: 'Woke up with intense spinning sensation, nystagmus, and severe nausea.',
          severity: 9,
          date: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000),
        },
        {
          type: 'diagnosis',
          title: 'Diagnosed with Vestibular Neuritis',
          description: 'ENT confirmed right-side vestibular nerve inflammation. Prescribed short course of steroids and vestibular rehabilitation therapy (VRT).',
          date: new Date(Date.now() - 85 * 24 * 60 * 60 * 1000),
        },
        {
          type: 'recovery',
          title: 'Full Balance Compensation Achieved',
          description: 'After 10 weeks of daily VRT gaze-stability exercises, balance is back to 95%. No more spinning!',
          severity: 1,
          date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
        },
      ],
    });

    logger.info('Journeys created.');

    // 4. Create Community Posts
    const post1 = await Post.create({
      author: patientUser1._id,
      title: 'Has anyone experienced brain fog that feels like a physical pressure behind the eyes?',
      content: 'I have been dealing with persistent fatigue and this distinct full/pressurized feeling behind my eyes for 2 months. My MRI came back clean. Looking to connect with anyone who has had similar symptoms and found pacing or specific physical therapy helpful.',
      category: 'seeking_similar',
      symptoms: ['brain fog', 'headache', 'eye pressure', 'fatigue'],
      status: 'managing',
      isAnonymous: true,
      upvotes: [patientUser2._id, doctorUser._id],
    });

    const post2 = await Post.create({
      author: patientUser2._id,
      title: 'Recovery Story: How Vestibular Rehab therapy cured my constant dizziness after 3 months',
      content: 'I wanted to share my story to give hope to anyone currently lying in bed with room-spinning dizziness. For 4 weeks I thought I would never walk straight again. Daily gaze stability exercises (VRT) retrained my brain to compensate. Don\'t lose hope!',
      category: 'recovery_story',
      symptoms: ['dizziness', 'vertigo', 'unsteadiness'],
      status: 'recovered',
      isAnonymous: false,
      upvotes: [patientUser1._id, adminUser._id],
    });

    const post3 = await Post.create({
      author: doctorUser._id,
      title: 'Doctor Insights: The distinction between acute fatigue and Post-Exertional Malaise (PEM)',
      content: 'As a neurologist, I frequently see patients confuse general tiredness with PEM. PEM is characterized by a delayed worsening of symptoms (24-48 hours) after minimal mental or physical effort. Understanding this difference is crucial for effective energy management.',
      category: 'doctor_experience',
      symptoms: ['fatigue', 'post-exertional malaise'],
      status: 'ongoing',
      isAnonymous: false,
      upvotes: [patientUser1._id, patientUser2._id, adminUser._id],
    });

    logger.info('Community posts created.');

    // 5. Create Comments
    await Comment.create({
      post: post1._id,
      author: doctorUser._id,
      content: 'Eye pressure alongside fatigue can often be related to autonomic dysfunction or cervical spine tension triggering occipital discomfort. Glad to hear your MRI was clear — definitely discuss cervical spine PT with your physician.',
      isAnonymous: false,
      upvotes: [patientUser1._id],
    });

    await Comment.create({
      post: post1._id,
      author: patientUser2._id,
      content: 'I had that exact same feeling during month 1 of vestibular neuritis! Gentle neck stretches and eye tracking exercises helped ease the strain for me.',
      isAnonymous: true,
      upvotes: [patientUser1._id],
    });

    logger.info('Comments created.');
    logger.info('🎉 Database seeding successfully finished!');
    process.exit(0);
  } catch (error) {
    logger.error('Error during seeding:', error);
    process.exit(1);
  }
};

seedData();

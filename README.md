# Symptom Circle — Health Journey Platform

> **Learn from real health journeys, not random searches.**

Symptom Circle is a production-ready, community-driven health journey platform that anonymously connects people experiencing similar symptoms and summarizes verified community experiences. It is **NOT** a symptom checker or diagnostic tool.

---

## ✅ Verified Working Features

### 1. 📖 Health Journey Journals (`/journals`)
- **Structured Timeline Logging**: Record symptoms with severity ratings (1–10), onset date, duration, triggers, treatments tried, and observed outcomes.
- **Privacy Controls**: Share journeys publicly (with full anonymity option) or keep them strictly private.
- **Status Tracking**: Track journey progression (`improving`, `stable`, `worsening`, `recovered`).
- **Clinical Verification**: Doctor verified tags on authenticated medical observations.

### 2. 💬 Community & Peer Discussions (`/community`)
- **Categorized Forum**: Create and filter posts by category (`seeking_similar`, `recovery_story`, `treatment_experience`, `doctor_experience`).
- **Helpful Reactions & Upvotes**: Community members can upvote and mark experiences as helpful.
- **Nested Comments**: Multilevel comment threads with author badges (`Verified Doctor`, `Patient`, `Admin`).

### 3. 🤖 AI Synthesis & Wisdom Engine (`/ai`)
- **Multi-Provider LLM Integration**: Automatic fallback support for **Google Gemini**, **Groq**, **OpenRouter**, and built-in heuristic fallbacks.
- **Semantic Similarity Matching**: Uses **Jina AI Embeddings** to cluster and retrieve relevant community journeys based on symptom context.
- **Synthesized Insights**: Generates structured summaries (key findings, common treatments tried, average timeline, questions for your doctor) without diagnostic speculation.
- **Safety Emergency Detector**: Built-in regex phrase detector instantly triggers emergency helpline alerts upon detecting critical medical symptoms (e.g., chest pain, stroke, severe distress).

### 4. 🩺 Verified Doctor Portal & Reviews (`/doctors`)
- **Professional Registration & Verification**: Doctors register with license numbers, medical specialties, and hospital affiliations, followed by admin approval workflows.
- **Specialized Doctor Dashboard (`/dashboard`)**: Tailored command center for medical practitioners to monitor verified responses, patient consultations, review breakdown, and clinical impact analytics.
- **Doctor Reviews & Ratings (`/api/v1/reviews`)**: Patient review and star-rating system (1–5 stars with written feedback) for verified doctors, with automated aggregate rating updates.
- **Verified Badging**: Distinctive visual badge applied to verified doctor profiles, community posts, and clinical comments.

### 5. 🔑 Enhanced Auth & Password Strength Security
- **Real-Time Password Strength Indicator**: Visual meter dynamically evaluating password entropy, length, uppercase/lowercase usage, numbers, and special characters.
- **Secure Password Reset**: Multi-step password reset workflow with strength validation on password updates.
- **Robust Error Handling**: Precise user-facing feedback for authentication errors and account protection.

### 6. 🛡️ Safety & Admin Moderation Center (`/admin`)
- **Reporting Workflow**: Users can report content for spam, harassment, or medical misinformation.
- **Admin Control Panel**: Review reported content, approve/reject doctor applications, suspend/manage users, and inspect real-time platform metrics.
- **Analytics Engine**: Real-time stats counting active users, public journeys, recovery rates, and top reported symptoms.

### 7. 🔔 In-App Notifications (`/notifications`)
- Real-time notification system for comments, post upvotes, review submissions, and verification status updates.
- Mark individual/all as read, with unread notification badge counter.

### 8. 🔐 Security & Production Architecture
- **Dual JWT Token Rotation**: Short-lived access tokens with sliding refresh token renewal via Axios HTTP interceptors.
- **Database & Backend**: Express 5 + MongoDB + Mongoose with schema validation, indexes, and aggregation pipelines.
- **Security Headers & Rate Limiting**: Helmet security, strict CORS policy, Winston logging, and API rate limiting.

---

## 🛠️ Architecture & Tech Stack

### **Frontend (`/client`)**
- **Framework**: React 19 + Vite 8
- **Styling**: Tailwind CSS v4 + Glassmorphism Design Tokens
- **Animations**: Framer Motion
- **State & Data Fetching**: TanStack React Query v5 + Axios (JWT interceptors)
- **Forms & Validation**: React Hook Form + Zod

### **Backend (`/server`)**
- **Runtime**: Node.js + Express 5
- **Pattern**: Layered Architecture (`Routes` -> `Controllers` -> `Services` -> `Models`)
- **Database**: MongoDB + Mongoose
- **Security**: JWT token rotation, Helmet, Express Rate Limit, CORS, BcryptJS

---

## 🚀 Quick Start & Running Locally

### Prerequisites
- Node.js 18+
- MongoDB (Local MongoDB instance or MongoDB Atlas connection)

### Setup Instructions

```bash
# 1. Install dependencies across root, server, and client
npm run install:all

# 2. Environment Configuration
# Copy example environment files
cp server/.env.example server/.env
cp client/.env.example client/.env

# Add your local MongoDB URI and optional AI / Cloudinary keys in server/.env

# 3. Seed Database (Creates verified demo users, doctors, journeys & posts)
npm run seed

# 4. Start Development Servers
# Terminal 1 (Backend Server on port 5000):
npm run dev:server

# Terminal 2 (Frontend Client on port 5173):
npm run dev:client
```

- **Backend API**: `http://localhost:5000/api/v1`
- **Frontend App**: `http://localhost:5173`

---

## 🔑 Demo Seed Accounts

After running `npm run seed`, you can log in using these credentials:

| Role | Email | Password | Features Accessible |
|---|---|---|---|
| **Admin** | `admin@symptomcircle.org` | `Password123!` | Admin Moderation, Doctor Approvals, User Management |
| **Doctor** | `dr.jenkins@symptomcircle.org` | `Password123!` | Doctor Verified Badge, Clinical Comments |
| **Patient 1** | `alex@example.com` | `Password123!` | Journal Creation, Community Discussions, AI Search |
| **Patient 2** | `elena@example.com` | `Password123!` | Recovery Story Sharing, Upvotes, Notifications |

---

## 🔒 GitHub Push Preparedness & Security

All API keys and secrets have been sanitized from `.env` and configuration files:
- All sensitive credentials are moved to `.env.example` templates.
- `.env` files are added to `.gitignore`.
- Monorepo build and linting verified cleanly (`npm run build:client` completed successfully).

---

## ⚕️ Safety Disclaimer
Symptom Circle is not a medical device and does not provide medical advice, diagnosis, or treatment. Always seek the guidance of a qualified healthcare professional.

---

## 📜 License
MIT

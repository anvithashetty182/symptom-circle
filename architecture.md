# Symptom Circle — Architecture

## Monorepo Structure
/client   — React + Vite + Tailwind + Framer Motion
/server   — Node.js + Express + MongoDB + JWT
/shared   — Shared types, constants, utilities

## Backend Layers
Routes → Controllers → Services → Repositories → Models

## AI Abstraction
Provider (Gemini/Groq/OpenRouter) → EmbeddingService → SimilarityEngine → SummaryService → App

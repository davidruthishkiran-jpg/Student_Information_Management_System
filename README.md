# AcademiQ - Student Information Management System

React + Vite project for managing student academic records.

## Quick Start
```bash
npm install
npm run dev
```

## Pages
- **Dashboard** - Stats, charts, leaderboard
- **Students** - CRUD with search/filter, detail drawer
- **Marks & Grades** - Subject-wise marks tracking
- **Attendance** - Monthly attendance management
- **Analytics** - Charts and insights
- **AI Search** - Semantic vector search + Claude AI insights

## Tech Stack
React 18, Vite, React Router v6, Zustand, Recharts, Lucide React, CSS Design System

## Data Architecture
- SQL Tables: students, marks, attendance (simulated)
- MongoDB Collections: performance_logs, analytics_data, student_embeddings (simulated)
- Vector Search: Semantic tag-based matching with Claude AI insights

## Notes
- Press `/` to focus the AI search input
- The AI Search page calls the Anthropic Claude API for intelligent insights
- All data is mock/simulated — replace with real API calls in `src/services/`

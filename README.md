# AI-Powered Reading Tutor (CapstoneApp)

A **hybrid offline-online** reading tutor built with **Expo + React Native + TypeScript**.
Students read passages aloud; the app captures their speech, compares it to the
original text, and returns instant feedback on **accuracy**, **words-per-minute (WPM)**,
mispronounced words, and an **adaptive recommendation** for what to read next.

This implements the system architecture in the project brief:

| Layer | What it does | Where |
| --- | --- | --- |
| **User Management** | Roles: Student, Teacher, Parent, Admin | `src/services/authService.ts`, `src/context/AuthContext.tsx` |
| **Frontend** | Reading interface, Quiz, Progress dashboard, offline access | `app/` |
| **External Services** | Speech-to-Text (Web Speech API), Text-to-Speech (expo-speech), Auth (Firebase-ready) | `src/engine/speech.ts`, `firebase-config.js` |
| **AI Reading Engine** | STT compare, error detection, accuracy & WPM, feedback, adaptive recommendation | `src/engine/readingEngine.ts` |
| **Backend / Data Layer** | Users, Reading Materials, Student Progress, Quiz Results, Analytics, Leaderboard | `src/services/dataService.ts` |
| **Sync** | Offline-online sync service | `src/services/syncService.ts` |

## Features

- **Read-aloud sessions** with live speech-to-text transcript (Chrome/web) and a
  manual-transcript fallback where recognition isn't available.
- **AI scoring** via word-level sequence alignment (LCS) that tolerates skipped/extra
  words, computes accuracy + WPM, and highlights missed words in the passage.
- **Adaptive recommendations** that move readers up/down levels based on performance.
- **Comprehension quizzes** per reading with instant grading.
- **Progress dashboard** with an accuracy trend chart and full history.
- **Leaderboard** ranking students by accuracy, fluency and quiz points.
- **Role-based dashboards** for Students, Teachers, Parents and Admins.
- **Local-first / offline** persistence (AsyncStorage) with a sync service and an
  optional Firebase backend.

## Getting started

```bash
npm install
npm run web      # run in the browser (best for speech recognition)
npm start        # Expo dev server (scan QR for iOS/Android)
```

> Speech recognition uses the browser **Web Speech API** and works best in Chrome.
> On native devices, recognition falls back to manual transcript entry so the AI
> engine can still score the reading.

## Demo accounts (password: `password`)

| Role | Email |
| --- | --- |
| Student | `student@demo.com` |
| Teacher | `teacher@demo.com` |
| Parent | `parent@demo.com` |
| Admin | `admin@demo.com` |

See [`SETUP_GUIDE.md`](./SETUP_GUIDE.md) for project structure and optional Firebase setup.

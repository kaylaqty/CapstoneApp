# Setup Guide

## Prerequisites
- Node.js 18+ and npm
- (Optional) Expo Go app on a phone, or an Android/iOS emulator

## Install & run
```bash
npm install
npm run web        # browser (recommended for speech recognition)
npm start          # Expo dev server for iOS/Android
```

## Project structure
```
app/                         # expo-router screens (file-based routing)
  _layout.tsx                # root layout + auth gating
  index.tsx                  # entry redirect
  auth.tsx                   # login / register (role selection)
  (tabs)/                    # Home, Reading, Progress, Leaderboard, Profile
  reading/[id].tsx           # read-aloud session (TTS + STT + scoring)
  quiz/[id].tsx              # comprehension quiz
src/
  components/ui.tsx          # shared UI primitives
  constants/                 # theme + seed data (readings, quizzes)
  context/AuthContext.tsx    # auth state provider
  engine/
    readingEngine.ts         # AI scoring (accuracy, WPM, errors, feedback)
    speech.ts                # TTS + Web Speech API STT
  models/types.ts            # domain models + collection names
  services/
    storage.ts               # AsyncStorage JSON wrapper
    authService.ts           # auth + roles + demo seed
    dataService.ts           # collections CRUD + analytics + leaderboard
    syncService.ts           # offline-online sync
  utils/                     # helpers + validators
firebase-config.js           # optional Firebase config
```

## How the AI Reading Engine works
1. The reading text and the spoken transcript are normalized into word arrays.
2. A **Longest Common Subsequence** alignment finds the in-order word matches,
   tolerating skipped words (omissions) and extra words (insertions).
3. **Accuracy** = matched words / total words. **WPM** = spoken words / minutes.
4. Unmatched original words become the "words to practice" list.
5. Feedback + an adaptive level recommendation are generated from the scores.

## Optional: enable Firebase
The app is **local-first** and runs fully offline without Firebase. To enable cloud
sync + Firebase Authentication:

1. Create a Firebase project and a web app; copy its config values.
2. Provide them via env vars (e.g. an `.env` consumed by Expo) or edit `firebase-config.js`:
   ```js
   export const firebaseConfig = {
     enabled: true,
     apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
     authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
     projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
     // ...
   };
   ```
3. Wire the Firestore writes inside `src/services/syncService.ts` (`syncNow`) and
   Firebase Auth inside `src/services/authService.ts`. The local data shapes already
   match the Firestore collections defined in `src/models/types.ts`.

## Type checking
```bash
npm run lint   # runs tsc --noEmit
```

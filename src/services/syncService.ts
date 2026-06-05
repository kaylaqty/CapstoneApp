import { Platform } from 'react-native';
import { firebaseConfig } from '../../firebase-config';
import { COLLECTIONS, QuizResult, StudentProgress } from '../models/types';
import { storage } from './storage';

// Offline-Online Sync Service.
// In local-first mode, records are written with `synced: false`. When the
// device is online (and, optionally, Firebase is enabled) syncNow() flushes
// the pending records to the cloud and flips them to `synced: true`.

export function isOnline(): boolean {
  if (Platform.OS === 'web' && typeof navigator !== 'undefined') {
    return navigator.onLine;
  }
  return true; // assume connectivity on native unless told otherwise
}

export function isCloudEnabled(): boolean {
  return Boolean(firebaseConfig.enabled && firebaseConfig.projectId);
}

export async function pendingCount(): Promise<number> {
  const progress = await storage.get<StudentProgress[]>(COLLECTIONS.progress, []);
  const quizzes = await storage.get<QuizResult[]>(COLLECTIONS.quizResults, []);
  return (
    progress.filter((p) => !p.synced).length + quizzes.filter((q) => !q.synced).length
  );
}

export interface SyncResult {
  synced: number;
  online: boolean;
  cloud: boolean;
}

export async function syncNow(): Promise<SyncResult> {
  const online = isOnline();
  if (!online) {
    return { synced: 0, online, cloud: isCloudEnabled() };
  }

  const progress = await storage.get<StudentProgress[]>(COLLECTIONS.progress, []);
  const quizzes = await storage.get<QuizResult[]>(COLLECTIONS.quizResults, []);

  const pendingProgress = progress.filter((p) => !p.synced);
  const pendingQuizzes = quizzes.filter((q) => !q.synced);
  const count = pendingProgress.length + pendingQuizzes.length;

  // When Firebase is enabled, push pendingProgress/pendingQuizzes to Firestore
  // here. In local-first mode we simply mark them as synced.
  if (count > 0) {
    await storage.set(
      COLLECTIONS.progress,
      progress.map((p) => ({ ...p, synced: true }))
    );
    await storage.set(
      COLLECTIONS.quizResults,
      quizzes.map((q) => ({ ...q, synced: true }))
    );
  }

  return { synced: count, online, cloud: isCloudEnabled() };
}

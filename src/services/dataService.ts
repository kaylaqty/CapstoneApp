import { SEED_MATERIALS, SEED_QUIZZES } from '../constants/seedData';
import {
  AnalyticsSnapshot,
  COLLECTIONS,
  LeaderboardEntry,
  Quiz,
  QuizResult,
  ReadingMaterial,
  StudentProgress,
  User,
} from '../models/types';
import { storage, uid } from './storage';

// Local-first data service. Every collection from the architecture diagram's
// Data Layer is persisted in AsyncStorage. A Firebase adapter can mirror these
// writes when cloud sync is enabled (see syncService).

export async function ensureSeeded(): Promise<void> {
  const materials = await storage.get<ReadingMaterial[]>(COLLECTIONS.materials, []);
  if (materials.length === 0) {
    await storage.set(COLLECTIONS.materials, SEED_MATERIALS);
  }
}

// ---- Reading materials ---------------------------------------------------
export async function getMaterials(): Promise<ReadingMaterial[]> {
  await ensureSeeded();
  return storage.get<ReadingMaterial[]>(COLLECTIONS.materials, []);
}

export async function getMaterial(id: string): Promise<ReadingMaterial | undefined> {
  const all = await getMaterials();
  return all.find((m) => m.id === id);
}

export async function addMaterial(
  data: Omit<ReadingMaterial, 'id' | 'wordCount'>
): Promise<ReadingMaterial> {
  const all = await getMaterials();
  const material: ReadingMaterial = {
    ...data,
    id: uid('mat-'),
    wordCount: data.text.trim().split(/\s+/).filter(Boolean).length,
  };
  await storage.set(COLLECTIONS.materials, [material, ...all]);
  return material;
}

// ---- Quizzes -------------------------------------------------------------
export function getQuizForMaterial(materialId: string): Quiz | undefined {
  return SEED_QUIZZES.find((q) => q.materialId === materialId);
}

// ---- Student progress ----------------------------------------------------
export async function getProgress(userId?: string): Promise<StudentProgress[]> {
  const all = await storage.get<StudentProgress[]>(COLLECTIONS.progress, []);
  const list = userId ? all.filter((p) => p.userId === userId) : all;
  return list.sort((a, b) => b.createdAt - a.createdAt);
}

export async function addProgress(
  data: Omit<StudentProgress, 'id' | 'createdAt' | 'synced'>
): Promise<StudentProgress> {
  const all = await storage.get<StudentProgress[]>(COLLECTIONS.progress, []);
  const entry: StudentProgress = {
    ...data,
    id: uid('prog-'),
    createdAt: Date.now(),
    synced: false,
  };
  await storage.set(COLLECTIONS.progress, [entry, ...all]);
  return entry;
}

// ---- Quiz results --------------------------------------------------------
export async function getQuizResults(userId?: string): Promise<QuizResult[]> {
  const all = await storage.get<QuizResult[]>(COLLECTIONS.quizResults, []);
  const list = userId ? all.filter((r) => r.userId === userId) : all;
  return list.sort((a, b) => b.createdAt - a.createdAt);
}

export async function addQuizResult(
  data: Omit<QuizResult, 'id' | 'createdAt' | 'synced'>
): Promise<QuizResult> {
  const all = await storage.get<QuizResult[]>(COLLECTIONS.quizResults, []);
  const entry: QuizResult = {
    ...data,
    id: uid('quiz-'),
    createdAt: Date.now(),
    synced: false,
  };
  await storage.set(COLLECTIONS.quizResults, [entry, ...all]);
  return entry;
}

// ---- Users (User Management collection) ----------------------------------
export async function getUsers(): Promise<User[]> {
  return storage.get<User[]>(COLLECTIONS.users, []);
}

// ---- Analytics engine ----------------------------------------------------
export async function computeAnalytics(userId: string): Promise<AnalyticsSnapshot> {
  const progress = await getProgress(userId);
  const quizzes = await getQuizResults(userId);

  const totalSessions = progress.length;
  const avgAccuracy =
    totalSessions === 0
      ? 0
      : Math.round(progress.reduce((s, p) => s + p.accuracy, 0) / totalSessions);
  const avgWpm =
    totalSessions === 0
      ? 0
      : Math.round(progress.reduce((s, p) => s + p.wpm, 0) / totalSessions);

  const totalQuizzes = quizzes.length;
  const avgQuizScore =
    totalQuizzes === 0
      ? 0
      : Math.round(
          (quizzes.reduce((s, q) => s + q.score / Math.max(q.total, 1), 0) / totalQuizzes) * 100
        );

  const lastActive = Math.max(
    progress[0]?.createdAt ?? 0,
    quizzes[0]?.createdAt ?? 0
  );

  return {
    userId,
    totalSessions,
    avgAccuracy,
    avgWpm,
    totalQuizzes,
    avgQuizScore,
    lastActive,
  };
}

// ---- Leaderboard ---------------------------------------------------------
export async function computeLeaderboard(): Promise<LeaderboardEntry[]> {
  const users = await getUsers();
  const progress = await storage.get<StudentProgress[]>(COLLECTIONS.progress, []);
  const quizzes = await storage.get<QuizResult[]>(COLLECTIONS.quizResults, []);

  const entries: LeaderboardEntry[] = users
    .filter((u) => u.role === 'student')
    .map((u) => {
      const userProgress = progress.filter((p) => p.userId === u.id);
      const userQuizzes = quizzes.filter((q) => q.userId === u.id);
      const sessions = userProgress.length;
      const avgAccuracy =
        sessions === 0
          ? 0
          : Math.round(userProgress.reduce((s, p) => s + p.accuracy, 0) / sessions);
      const avgWpm =
        sessions === 0
          ? 0
          : Math.round(userProgress.reduce((s, p) => s + p.wpm, 0) / sessions);
      // Points reward accuracy, fluency and quiz success.
      const points =
        Math.round(avgAccuracy * 2 + avgWpm) +
        userQuizzes.reduce((s, q) => s + q.score * 10, 0);
      return {
        userId: u.id,
        name: u.name,
        points,
        avgAccuracy,
        avgWpm,
        sessions,
      };
    });

  return entries.sort((a, b) => b.points - a.points);
}

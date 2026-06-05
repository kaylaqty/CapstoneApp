// Core domain models for the AI-Powered Reading Tutor.
// These mirror the "Data Layer" collections in the system architecture.

export type Role = 'student' | 'teacher' | 'parent' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  // Optional linkage: a parent/teacher can be associated with student ids.
  linkedStudentIds?: string[];
  createdAt: number;
}

export type ReadingLevel = 'beginner' | 'intermediate' | 'advanced';

export interface ReadingMaterial {
  id: string;
  title: string;
  level: ReadingLevel;
  text: string;
  wordCount: number;
  category: string;
}

// Result of the AI Reading Engine evaluating one read-aloud attempt.
export interface ReadingEvaluation {
  accuracy: number; // 0-100, % of words read correctly
  wpm: number; // words per minute
  correctWords: number;
  totalWords: number;
  mispronounced: string[]; // words from the original that were missed/incorrect
  durationSec: number;
  feedback: string;
  recommendation: string;
  level: ReadingLevel; // recommended next level
}

export interface StudentProgress {
  id: string;
  userId: string;
  materialId: string;
  materialTitle: string;
  accuracy: number;
  wpm: number;
  durationSec: number;
  createdAt: number;
  synced: boolean;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  answerIndex: number;
}

export interface Quiz {
  id: string;
  materialId: string;
  questions: QuizQuestion[];
}

export interface QuizResult {
  id: string;
  userId: string;
  quizId: string;
  materialId: string;
  score: number; // number correct
  total: number;
  createdAt: number;
  synced: boolean;
}

export interface AnalyticsSnapshot {
  userId: string;
  totalSessions: number;
  avgAccuracy: number;
  avgWpm: number;
  totalQuizzes: number;
  avgQuizScore: number; // percentage
  lastActive: number;
}

export interface LeaderboardEntry {
  userId: string;
  name: string;
  points: number;
  avgAccuracy: number;
  avgWpm: number;
  sessions: number;
}

// Names of the persisted collections (Data Layer).
export const COLLECTIONS = {
  users: 'users',
  materials: 'reading_materials',
  progress: 'student_progress',
  quizResults: 'quiz_results',
  analytics: 'analytics',
  leaderboard: 'leaderboard',
  session: 'auth_session',
} as const;

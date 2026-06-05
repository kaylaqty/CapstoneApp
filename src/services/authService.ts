import { COLLECTIONS, Role, StudentProgress, User } from '../models/types';
import { storage, uid } from './storage';

// Local-first authentication + role management (mirrors Firebase Auth).
// Credentials are stored separately from the user profile collection.

interface Credential {
  email: string;
  // Lightweight non-reversible-ish hash. For a real deployment, use Firebase Auth.
  hash: string;
}

const CREDS_KEY = 'auth_credentials';

function hashPassword(pw: string): string {
  let h = 0;
  for (let i = 0; i < pw.length; i++) {
    h = (Math.imul(31, h) + pw.charCodeAt(i)) | 0;
  }
  return `h${h}`;
}

async function getCreds(): Promise<Credential[]> {
  return storage.get<Credential[]>(CREDS_KEY, []);
}

export async function seedDemoAccounts(): Promise<void> {
  const users = await storage.get<User[]>(COLLECTIONS.users, []);
  if (users.length > 0) return;

  const now = Date.now();
  const demoUsers: User[] = [
    { id: 'u-admin', name: 'Admin User', email: 'admin@demo.com', role: 'admin', createdAt: now },
    { id: 'u-teacher', name: 'Ms. Garcia', email: 'teacher@demo.com', role: 'teacher', createdAt: now },
    {
      id: 'u-parent',
      name: 'Parent Cruz',
      email: 'parent@demo.com',
      role: 'parent',
      createdAt: now,
      linkedStudentIds: ['u-student', 'u-anna'],
    },
    { id: 'u-student', name: 'Liam Santos', email: 'student@demo.com', role: 'student', createdAt: now },
    { id: 'u-anna', name: 'Anna Reyes', email: 'anna@demo.com', role: 'student', createdAt: now },
    { id: 'u-ben', name: 'Ben Tan', email: 'ben@demo.com', role: 'student', createdAt: now },
  ];
  await storage.set(COLLECTIONS.users, demoUsers);

  const creds: Credential[] = demoUsers.map((u) => ({
    email: u.email,
    hash: hashPassword('password'),
  }));
  await storage.set(CREDS_KEY, creds);

  // Seed some progress so leaderboard / dashboards aren't empty on first run.
  const seedProgress: StudentProgress[] = [
    mkProgress('u-anna', 'mat-3', 'The Curious Astronaut', 96, 142, now - 86400000),
    mkProgress('u-anna', 'mat-1', 'The Little Seed', 92, 110, now - 172800000),
    mkProgress('u-ben', 'mat-1', 'The Little Seed', 78, 88, now - 90000000),
    mkProgress('u-student', 'mat-2', 'My Friend the Dog', 85, 102, now - 200000000),
  ];
  await storage.set(COLLECTIONS.progress, seedProgress);
}

function mkProgress(
  userId: string,
  materialId: string,
  materialTitle: string,
  accuracy: number,
  wpm: number,
  createdAt: number
): StudentProgress {
  return {
    id: uid('prog-'),
    userId,
    materialId,
    materialTitle,
    accuracy,
    wpm,
    durationSec: 60,
    createdAt,
    synced: true,
  };
}

export async function register(
  name: string,
  email: string,
  password: string,
  role: Role
): Promise<User> {
  const normEmail = email.trim().toLowerCase();
  const users = await storage.get<User[]>(COLLECTIONS.users, []);
  if (users.some((u) => u.email === normEmail)) {
    throw new Error('An account with that email already exists.');
  }
  const user: User = {
    id: uid('u-'),
    name: name.trim(),
    email: normEmail,
    role,
    createdAt: Date.now(),
  };
  await storage.set(COLLECTIONS.users, [...users, user]);

  const creds = await getCreds();
  await storage.set(CREDS_KEY, [...creds, { email: normEmail, hash: hashPassword(password) }]);

  await storage.set(COLLECTIONS.session, user);
  return user;
}

export async function login(email: string, password: string): Promise<User> {
  const normEmail = email.trim().toLowerCase();
  const creds = await getCreds();
  const cred = creds.find((c) => c.email === normEmail);
  if (!cred || cred.hash !== hashPassword(password)) {
    throw new Error('Invalid email or password.');
  }
  const users = await storage.get<User[]>(COLLECTIONS.users, []);
  const user = users.find((u) => u.email === normEmail);
  if (!user) throw new Error('Account not found.');
  await storage.set(COLLECTIONS.session, user);
  return user;
}

export async function logout(): Promise<void> {
  await storage.remove(COLLECTIONS.session);
}

export async function getCurrentUser(): Promise<User | null> {
  return storage.get<User | null>(COLLECTIONS.session, null);
}

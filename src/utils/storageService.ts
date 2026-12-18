import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type { PersonalRecordEntry, UserProfile } from './progressLogic';
import { createDefaultProfile } from './progressLogic';

const LOCAL_PROFILE_KEY = 'adam_juggling_profile_v1';
const LOCAL_RECORDS_KEY = 'adam_juggling_records_v1';

export function loadLocalProfile(): UserProfile | null {
  try {
    const raw = window.localStorage.getItem(LOCAL_PROFILE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as UserProfile;
    if (!parsed || typeof parsed.onboardingCompleted !== 'boolean') return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveLocalProfile(profile: UserProfile): void {
  try {
    window.localStorage.setItem(LOCAL_PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadLocalRecords(): PersonalRecordEntry[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_RECORDS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as PersonalRecordEntry[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLocalRecords(records: PersonalRecordEntry[]): void {
  try {
    window.localStorage.setItem(LOCAL_RECORDS_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage quota errors
  }
}

function sanitizeProfilePayload(profile: UserProfile, uid: string) {
  return {
    uid,
    displayName: (profile.displayName || 'Adam').slice(0, 80),
    level: profile.level,
    goal: profile.goal,
    onboardingCompleted: Boolean(profile.onboardingCompleted),
    selectedBallSkin: profile.selectedBallSkin,
    streak: Math.max(0, Math.min(10000, Math.round(profile.streak))),
    lastPracticeDate: (profile.lastPracticeDate || '').slice(0, 16),
    totalThrows: Math.max(0, Math.min(10000000, Math.round(profile.totalThrows))),
    totalMinutes: Math.max(0, Math.min(1000000, Math.round(profile.totalMinutes))),
    unlockedSkills: profile.unlockedSkills.slice(0, 30),
    masteredSkills: profile.masteredSkills.slice(0, 30),
    dailyHistory: profile.dailyHistory.slice(-60),
    completedMissionsDate: (profile.completedMissionsDate || '').slice(0, 16),
    completedMissionIds: profile.completedMissionIds.slice(0, 10),
  };
}

export async function fetchFirestoreProfile(uid: string): Promise<UserProfile | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      ...createDefaultProfile(uid),
      uid,
      displayName: String(data.displayName || 'Adam'),
      level: data.level || 'beginner',
      goal: data.goal || 'basics',
      onboardingCompleted: Boolean(data.onboardingCompleted),
      selectedBallSkin: data.selectedBallSkin || 'fly_juggler',
      streak: Number(data.streak || 0),
      lastPracticeDate: String(data.lastPracticeDate || ''),
      totalThrows: Number(data.totalThrows || 0),
      totalMinutes: Number(data.totalMinutes || 0),
      unlockedSkills: Array.isArray(data.unlockedSkills) ? data.unlockedSkills : ['1_ball_toss'],
      masteredSkills: Array.isArray(data.masteredSkills) ? data.masteredSkills : [],
      dailyHistory: Array.isArray(data.dailyHistory) ? data.dailyHistory : [],
      completedMissionsDate: String(data.completedMissionsDate || ''),
      completedMissionIds: Array.isArray(data.completedMissionIds) ? data.completedMissionIds : [],
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveFirestoreProfile(profile: UserProfile, uid: string): Promise<void> {
  const path = `users/${uid}`;
  const payload = sanitizeProfilePayload(profile, uid);
  try {
    const docRef = doc(db, 'users', uid);
    const existing = await getDoc(docRef);
    if (!existing.exists()) {
      await setDoc(docRef, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const { uid: _omitUid, ...updatable } = payload;
      await updateDoc(docRef, {
        ...updatable,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchFirestoreRecords(uid: string): Promise<PersonalRecordEntry[]> {
  const path = `users/${uid}/records`;
  try {
    const q = query(
      collection(db, 'users', uid, 'records'),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(50),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ownerId: String(data.ownerId || uid),
        trickId: String(data.trickId || '3_ball_cascade'),
        trickName: String(data.trickName || '3-Ball Cascade'),
        balls: Number(data.balls || 3),
        throws: Number(data.throws || 0),
        source: data.source === 'camera' ? 'camera' : 'manual',
        note: String(data.note || ''),
        achievedDate: String(data.achievedDate || ''),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createFirestoreRecord(
  uid: string,
  entry: PersonalRecordEntry,
): Promise<void> {
  const safeId = entry.id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64) || `rec_${Date.now()}`;
  const path = `users/${uid}/records/${safeId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'records', safeId), {
      ownerId: uid,
      trickId: entry.trickId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64),
      trickName: entry.trickName.slice(0, 80),
      balls: Math.max(1, Math.min(9, Math.round(entry.balls))),
      throws: Math.max(1, Math.min(100000, Math.round(entry.throws))),
      source: entry.source,
      note: (entry.note || '').slice(0, 200),
      achievedDate: (entry.achievedDate || '').slice(0, 16),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteFirestoreRecord(uid: string, recordId: string): Promise<void> {
  const safeId = recordId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  const path = `users/${uid}/records/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'records', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

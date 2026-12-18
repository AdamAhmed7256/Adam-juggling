import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  Camera,
  Flame,
  GitBranch,
  Home,
  Sliders,
  Trophy,
} from 'lucide-react';
import {
  auth,
  signInWithGoogle,
  signOutUser,
  testConnection,
} from './firebase';
import type {
  BallSkinId,
  JugglingSkill,
  PatternStyle,
  SkillLevel,
  UserGoal,
} from './data/jugglingData';
import {
  completeSkillAndUnlockChildren,
  createDefaultProfile,
  getInitialUnlockedSkills,
  getTodayDateStr,
  recordPracticeActivity,
  type PersonalRecordEntry,
  type UserProfile,
} from './utils/progressLogic';
import {
  createFirestoreRecord,
  deleteFirestoreRecord,
  fetchFirestoreProfile,
  fetchFirestoreRecords,
  loadLocalProfile,
  loadLocalRecords,
  saveFirestoreProfile,
  saveLocalProfile,
  saveLocalRecords,
} from './utils/storageService';
import { ErrorBoundary } from './components/ErrorBoundary';
import {
  ChristmasPageAtmosphere,
  ChristmasTopGarland,
  PeppermintLollipopIcon,
} from './components/ChristmasDecor';
import { HomeHub } from './components/HomeHub';
import { JugglingLabView } from './components/JugglingLabView';
import { OnboardingWizard } from './components/OnboardingWizard';
import { RecordsAndProfileView } from './components/RecordsAndProfileView';
import { SkillTreeView } from './components/SkillTreeView';
import { ThrowCounterView } from './components/ThrowCounterView';

type AppTab = 'home' | 'tree' | 'lab' | 'camera' | 'records';

const NAV_ITEMS: { id: AppTab; shortLabel: string; fullLabel: string; Icon: typeof Home }[] = [
  { id: 'home', shortLabel: 'Today', fullLabel: 'Today', Icon: Home },
  { id: 'tree', shortLabel: 'Tree', fullLabel: 'Skill Tree', Icon: GitBranch },
  { id: 'lab', shortLabel: 'Lab', fullLabel: 'Juggling Lab', Icon: Sliders },
  { id: 'camera', shortLabel: 'Camera', fullLabel: 'Throw Counter', Icon: Camera },
  { id: 'records', shortLabel: 'Records', fullLabel: 'Records', Icon: Trophy },
];

function AdamJugglingApp() {
  const isAutostart =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('autostart') === '1';

  const [profile, setProfile] = useState<UserProfile>(() => {
    const saved = loadLocalProfile();
    if (saved) return saved;
    if (isAutostart) {
      return createDefaultProfile('local-juggler', 'Adam', 'intermediate', 'tricks', true);
    }
    return createDefaultProfile();
  });

  const [records, setRecords] = useState<PersonalRecordEntry[]>(() => {
    const saved = loadLocalRecords();
    if (saved.length > 0) return saved;
    return [
      {
        id: 'seed_cascade_1',
        ownerId: 'local-juggler',
        trickId: '3_ball_cascade',
        trickName: '3-Ball Cascade',
        balls: 3,
        throws: 24,
        source: 'manual',
        note: 'Starter run',
        achievedDate: getTodayDateStr(),
      },
    ];
  });

  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [treeTargetSkillId, setTreeTargetSkillId] = useState<string | null>(null);
  const [labPreset, setLabPreset] = useState<{
    siteswap: string;
    style: PatternStyle;
    name: string;
  } | null>(null);

  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);

  useEffect(() => {
    void testConnection();
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      if (user) {
        void (async () => {
          try {
            const remoteProfile = await fetchFirestoreProfile(user.uid);
            if (remoteProfile) {
              setProfile(remoteProfile);
              saveLocalProfile(remoteProfile);
            } else {
              const local = loadLocalProfile() || profile;
              const synced = {
                ...local,
                uid: user.uid,
                displayName: local.displayName || user.displayName || 'Adam',
              };
              setProfile(synced);
              saveLocalProfile(synced);
              if (synced.onboardingCompleted) {
                await saveFirestoreProfile(synced, user.uid);
              }
            }
            const remoteRecords = await fetchFirestoreRecords(user.uid);
            if (remoteRecords.length > 0) {
              setRecords(remoteRecords);
              saveLocalRecords(remoteRecords);
            }
          } catch {
            // Keep local mode resilient if offline or permissions error surfaced cleanly
          }
        })();
      }
    });
    return () => unsub();
  }, []);

  const persistProfile = useCallback(
    (next: UserProfile) => {
      setProfile(next);
      saveLocalProfile(next);
      if (firebaseUser && next.onboardingCompleted) {
        void saveFirestoreProfile(next, firebaseUser.uid);
      }
    },
    [firebaseUser],
  );

  function handleOnboardingComplete(data: {
    displayName: string;
    level: SkillLevel;
    goal: UserGoal;
  }) {
    const initial = getInitialUnlockedSkills(data.level);
    const completed: UserProfile = {
      ...profile,
      displayName: data.displayName,
      level: data.level,
      goal: data.goal,
      onboardingCompleted: true,
      unlockedSkills: initial.unlockedSkills,
      masteredSkills: initial.masteredSkills,
    };
    persistProfile(completed);
  }

  async function handleGoogleSignIn() {
    setIsSigningIn(true);
    try {
      await signInWithGoogle();
    } finally {
      setIsSigningIn(false);
    }
  }

  async function handleGoogleSignOut() {
    await signOutUser();
  }

  function handleCompleteMission(missionId: string) {
    const next = recordPracticeActivity(profile, {
      throws: 15,
      minutes: 3,
      missionId,
    });
    persistProfile(next);
  }

  function handleMasterSkill(skillId: string, throwsLogged: number) {
    let next = completeSkillAndUnlockChildren(profile, skillId);
    next = recordPracticeActivity(next, {
      throws: throwsLogged,
      minutes: 4,
      missionId: 'mission_pr',
    });
    persistProfile(next);
  }

  function handleAddRecord(opts: {
    trickId: string;
    trickName: string;
    balls: number;
    throws: number;
    source?: 'camera' | 'manual';
    note?: string;
  }) {
    const entry: PersonalRecordEntry = {
      id: `rec_${Date.now()}`,
      ownerId: firebaseUser?.uid || profile.uid,
      trickId: opts.trickId,
      trickName: opts.trickName,
      balls: opts.balls,
      throws: opts.throws,
      source: opts.source || 'manual',
      note: opts.note || '',
      achievedDate: getTodayDateStr(),
    };
    const nextRecords = [entry, ...records];
    setRecords(nextRecords);
    saveLocalRecords(nextRecords);

    if (firebaseUser) {
      void createFirestoreRecord(firebaseUser.uid, entry);
    }

    const updatedProfile = recordPracticeActivity(profile, {
      throws: opts.throws,
      minutes: 2,
      missionId: opts.source === 'camera' ? 'mission_throws' : 'mission_pr',
    });
    persistProfile(updatedProfile);
  }

  function handleDeleteRecord(recordId: string) {
    const nextRecords = records.filter((r) => r.id !== recordId);
    setRecords(nextRecords);
    saveLocalRecords(nextRecords);
    if (firebaseUser) {
      void deleteFirestoreRecord(firebaseUser.uid, recordId);
    }
  }

  function handleSelectBallSkin(skin: BallSkinId) {
    persistProfile({ ...profile, selectedBallSkin: skin });
  }

  function handleOpenSkillInLab(skill: JugglingSkill) {
    setLabPreset({
      siteswap: skill.siteswap,
      style: skill.style,
      name: skill.name,
    });
    setActiveTab('lab');
  }

  if (!profile.onboardingCompleted) {
    return (
      <OnboardingWizard
        initialName={firebaseUser?.displayName || ''}
        onComplete={handleOnboardingComplete}
        onGoogleSignIn={handleGoogleSignIn}
        isSigningIn={isSigningIn}
        signedInEmail={firebaseUser?.email}
      />
    );
  }

  return (
    <div className="min-h-screen christmas-candy-bg text-slate-900 pb-24 md:pb-10 relative">
      <ChristmasPageAtmosphere />
      {/* Top Navigation Bar — Festive Christmas & Lollipop Theme */}
      <header className="sticky top-0 z-30 bg-red-50/95 backdrop-blur-md border-b-2 border-red-200/90 shadow-xs">
        <ChristmasTopGarland />
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-12 sm:h-14 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="text-lg sm:text-xl font-extrabold tracking-tight text-red-600 whitespace-nowrap shrink-0 font-display flex items-center gap-1.5"
          >
            <PeppermintLollipopIcon className="w-6 h-7 shrink-0" />
            <span>Adam juggling</span>
          </button>

          {/* Zone 2: Desktop Navigation Links */}
          <nav
            aria-label="Main navigation"
            className="hidden md:flex items-center gap-6 text-sm font-semibold text-red-950/75"
          >
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-red-600 text-red-700 font-bold'
                      : 'border-transparent hover:text-red-700'
                  }`}
                >
                  {item.fullLabel}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action (Desktop) / Streak Indicator (Mobile) */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="flex md:hidden items-center gap-1.5 text-xs font-bold text-red-700 tabular-nums">
              <Flame className="w-4 h-4" aria-hidden="true" />
              <span>{profile.streak}d</span>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('camera')}
              className="hidden md:inline-flex min-h-[40px] px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-bold hover:bg-red-700 transition-colors whitespace-nowrap shrink-0 items-center gap-1.5 shadow-sm"
            >
              <Camera className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Start Practice</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7">
        {activeTab === 'home' && (
          <HomeHub
            profile={profile}
            records={records}
            onNavigate={setActiveTab}
            onCompleteMission={handleCompleteMission}
            onOpenSkillInTree={(skillId) => {
              setTreeTargetSkillId(skillId);
              setActiveTab('tree');
            }}
          />
        )}

        {activeTab === 'tree' && (
          <SkillTreeView
            profile={profile}
            records={records}
            initialSkillId={treeTargetSkillId}
            onClearInitialSkill={() => setTreeTargetSkillId(null)}
            onMasterSkill={handleMasterSkill}
            onOpenInLab={handleOpenSkillInLab}
          />
        )}

        {activeTab === 'lab' && (
          <JugglingLabView
            selectedBallSkin={profile.selectedBallSkin}
            initialPreset={labPreset}
            onSelectBallSkin={handleSelectBallSkin}
            onPracticeSessionLogged={() =>
              persistProfile(
                recordPracticeActivity(profile, {
                  throws: 20,
                  minutes: 3,
                  missionId: 'mission_lab',
                }),
              )
            }
          />
        )}

        {activeTab === 'camera' && (
          <ThrowCounterView
            onSaveThrowsToRecord={(opts) =>
              handleAddRecord({
                ...opts,
                source: 'camera',
                note: 'Counted via camera',
              })
            }
          />
        )}

        {activeTab === 'records' && (
          <RecordsAndProfileView
            profile={profile}
            records={records}
            signedInEmail={firebaseUser?.email || null}
            isSigningIn={isSigningIn}
            onAddRecord={(opts) =>
              handleAddRecord({ ...opts, source: 'manual' })
            }
            onDeleteRecord={handleDeleteRecord}
            onUpdateProfile={(updates) =>
              persistProfile({
                ...profile,
                displayName: updates.displayName,
                level: updates.level,
                goal: updates.goal,
              })
            }
            onGoogleSignIn={handleGoogleSignIn}
            onGoogleSignOut={handleGoogleSignOut}
          />
        )}
      </main>

      {/* Fixed Mobile Bottom Tab Bar — Festive Candy-Cane Trim */}
      <nav
        aria-label="Bottom navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-red-50/95 backdrop-blur-md border-t border-red-200 pb-safe"
      >
        <div className="h-1 w-full candy-cane-strip" aria-hidden="true" />
        <div className="grid grid-cols-5 h-16 items-center">
          {NAV_ITEMS.map(({ id, shortLabel, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`min-h-[48px] flex flex-col items-center justify-center gap-1 transition-colors ${
                  active ? 'text-red-600 font-bold' : 'text-slate-500 font-medium'
                }`}
              >
                <Icon className="w-5 h-5" aria-hidden="true" />
                <span className="text-[11px] leading-none">{shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AdamJugglingApp />
    </ErrorBoundary>
  );
}

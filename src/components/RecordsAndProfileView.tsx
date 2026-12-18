import { useState } from 'react';
import {
  Cloud,
  LogOut,
  Plus,
  Trash2,
  UserCheck,
} from 'lucide-react';
import {
  SKILLS_TREE,
  type SkillLevel,
  type UserGoal,
} from '../data/jugglingData';
import {
  computeBestRecordsByTrick,
  type PersonalRecordEntry,
  type UserProfile,
} from '../utils/progressLogic';
import {
  CandyCaneIcon,
  ChristmasOrnamentIcon,
  ChristmasStockingIcon,
  PeppermintLollipopIcon,
} from './ChristmasDecor';

interface RecordsAndProfileViewProps {
  profile: UserProfile;
  records: PersonalRecordEntry[];
  signedInEmail: string | null;
  isSigningIn: boolean;
  onAddRecord: (opts: {
    trickId: string;
    trickName: string;
    balls: number;
    throws: number;
    note: string;
  }) => void;
  onDeleteRecord: (recordId: string) => void;
  onUpdateProfile: (updates: {
    displayName: string;
    level: SkillLevel;
    goal: UserGoal;
  }) => void;
  onGoogleSignIn: () => Promise<void>;
  onGoogleSignOut: () => Promise<void>;
}

export function RecordsAndProfileView({
  profile,
  records,
  signedInEmail,
  isSigningIn,
  onAddRecord,
  onDeleteRecord,
  onUpdateProfile,
  onGoogleSignIn,
  onGoogleSignOut,
}: RecordsAndProfileViewProps) {
  const [trickId, setTrickId] = useState('3_ball_cascade');
  const [throwsInput, setThrowsInput] = useState('');
  const [noteInput, setNoteInput] = useState('');
  const [formError, setFormError] = useState('');

  const [editName, setEditName] = useState(profile.displayName);
  const [editLevel, setEditLevel] = useState<SkillLevel>(profile.level);
  const [editGoal, setEditGoal] = useState<UserGoal>(profile.goal);
  const [profileSavedMsg, setProfileSavedMsg] = useState('');

  const bestRecords = computeBestRecordsByTrick(records);

  function handleRecordSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsedThrows = Number(throwsInput);
    if (!Number.isInteger(parsedThrows) || parsedThrows <= 0 || parsedThrows > 100000) {
      setFormError('Enter a whole number of throws between 1 and 100,000');
      return;
    }
    const skill = SKILLS_TREE.find((s) => s.id === trickId) || SKILLS_TREE[2];
    setFormError('');
    onAddRecord({
      trickId: skill.id,
      trickName: skill.name,
      balls: skill.balls,
      throws: parsedThrows,
      note: noteInput.trim(),
    });
    setThrowsInput('');
    setNoteInput('');
  }

  function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = editName.trim();
    if (!trimmed) return;
    onUpdateProfile({
      displayName: trimmed,
      level: editLevel,
      goal: editGoal,
    });
    setProfileSavedMsg('Profile saved successfully');
    window.setTimeout(() => setProfileSavedMsg(''), 2500);
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6">
          <section className="candy-card rounded-3xl overflow-hidden">
            <div className="h-2 w-full candy-cane-strip" aria-hidden="true" />
            <div className="p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h1 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
                    <PeppermintLollipopIcon className="w-6 h-7 shrink-0" />
                    <span>Personal Records (PRs)</span>
                  </h1>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Log your highest consecutive catches/throws per pattern and track your progress over time.
                  </p>
                </div>
                <ChristmasOrnamentIcon className="w-7 h-9 shrink-0" />
              </div>

              <form
                onSubmit={handleRecordSubmit}
                className="p-4 rounded-2xl peppermint-surface space-y-3"
              >
                <div className="text-xs font-bold text-red-900 flex items-center gap-1.5">
                  <CandyCaneIcon className="w-4 h-5 shrink-0" />
                  <span>Add New Personal Record</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                  <div className="sm:col-span-5">
                    <label htmlFor="pr-trick-select" className="sr-only">
                      Pattern
                    </label>
                    <select
                      id="pr-trick-select"
                      value={trickId}
                      onChange={(e) => setTrickId(e.target.value)}
                      className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-600"
                    >
                      {SKILLS_TREE.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({s.balls}B)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-4">
                    <label htmlFor="pr-throws-input" className="sr-only">
                      Throw count
                    </label>
                    <input
                      id="pr-throws-input"
                      type="number"
                      min={1}
                      max={100000}
                      value={throwsInput}
                      onChange={(e) => {
                        setThrowsInput(e.target.value);
                        if (formError) setFormError('');
                      }}
                      placeholder="Throws (e.g. 240)"
                      className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 bg-white text-xs text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-red-600"
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <button
                      type="submit"
                      className="w-full min-h-[44px] px-3 rounded-xl bg-red-600 text-white text-xs font-bold hover:bg-red-700 transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                      <span>Log PR</span>
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="pr-note-input" className="sr-only">
                    Optional note
                  </label>
                  <input
                    id="pr-note-input"
                    type="text"
                    maxLength={120}
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                    placeholder="Optional note (e.g. With Christmas Candy balls)"
                    className="w-full min-h-[40px] px-3 rounded-xl border border-slate-200 bg-white text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-red-600"
                  />
                </div>

                {formError && (
                  <p className="text-xs font-medium text-red-600">{formError}</p>
                )}
              </form>

              {bestRecords.length === 0 ? (
                <div className="py-8 text-center text-sm text-slate-500 border border-dashed border-slate-200 rounded-2xl">
                  No personal records logged yet. Add your first run above or use the Camera Throw Counter!
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {bestRecords.map((item) => (
                    <div
                      key={item.trickId}
                      className="py-3.5 flex items-center justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-slate-900 font-display">
                          {item.trickName}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
                          {item.balls} {item.balls === 1 ? 'ball' : 'balls'} · {item.attemptsCount}{' '}
                          {item.attemptsCount === 1 ? 'run' : 'runs'} · Last updated: {item.achievedDate}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-xl font-extrabold text-red-600 tabular-nums">
                          {item.bestThrows}
                        </div>
                        <div className="text-[11px] text-slate-500">throws</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {records.length > 0 && (
            <section className="candy-card rounded-3xl overflow-hidden">
              <div className="h-1.5 w-full candy-cane-strip" aria-hidden="true" />
              <div className="p-5 sm:p-6 space-y-3">
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-1.5">
                  <ChristmasStockingIcon className="w-5 h-6 shrink-0" />
                  <span>Recent Runs</span>
                </h2>
                <div className="divide-y divide-red-200/60">
                  {records.slice(0, 10).map((rec) => (
                    <div
                      key={rec.id}
                      className="py-3 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-slate-900 tabular-nums">
                          {rec.trickName} — {rec.throws} throws
                        </div>
                        <div className="text-xs text-slate-500">
                          {rec.source === 'camera' ? 'Camera counter' : 'Manual log'} · {rec.achievedDate}
                          {rec.note ? ` · ${rec.note}` : ''}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteRecord(rec.id)}
                        aria-label={`Delete run ${rec.trickName} (${rec.throws} throws)`}
                        className="min-h-[44px] min-w-[44px] rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 flex items-center justify-center transition-colors shrink-0"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}
        </div>

        <div className="lg:col-span-5 space-y-6">
          <section className="candy-card rounded-3xl overflow-hidden">
            <div className="h-2 w-full candy-cane-strip" aria-hidden="true" />
            <div className="p-5 sm:p-6 space-y-4">
              <div className="flex items-center gap-2.5">
                <Cloud className="w-5 h-5 text-red-600" aria-hidden="true" />
                <h2 className="text-base font-bold text-slate-900">
                  Cloud Sync (Firebase)
                </h2>
              </div>

              {signedInEmail ? (
                <div className="space-y-3">
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Your account is connected. Your profile, skill tree, and personal records sync automatically:
                    <span className="block font-bold text-red-800 mt-1">
                      {signedInEmail}
                    </span>
                  </p>
                  <button
                    type="button"
                    onClick={() => void onGoogleSignOut()}
                    className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 flex items-center gap-2"
                  >
                    <LogOut className="w-4 h-4" aria-hidden="true" />
                    <span>Sign Out</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Your setup is saved on this device so onboarding won&apos;t repeat. Sign in with Google to sync across devices.
                  </p>
                  <button
                    type="button"
                    disabled={isSigningIn}
                    onClick={() => void onGoogleSignIn()}
                    className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-red-600 text-white text-xs font-bold hover:bg-red-700 transition-colors disabled:opacity-60"
                  >
                    {isSigningIn ? 'Signing in...' : 'Sign in with Google'}
                  </button>
                </div>
              )}
            </div>
          </section>

          <section className="candy-card rounded-3xl overflow-hidden">
            <div className="h-2 w-full candy-cane-strip" aria-hidden="true" />
            <div className="p-5 sm:p-6 space-y-4">
              <div className="flex items-center gap-2.5">
                <UserCheck className="w-5 h-5 text-red-600" aria-hidden="true" />
                <h2 className="text-base font-bold text-slate-900">
                  Level & Goal Settings
                </h2>
              </div>

              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="profile-name-input"
                    className="block text-xs font-bold text-slate-800"
                  >
                    Name
                  </label>
                  <input
                    id="profile-name-input"
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    maxLength={50}
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-600"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="profile-level-select"
                    className="block text-xs font-bold text-slate-800"
                  >
                    Current Level
                  </label>
                  <select
                    id="profile-level-select"
                    value={editLevel}
                    onChange={(e) => setEditLevel(e.target.value as SkillLevel)}
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-600"
                  >
                    <option value="beginner">Beginner — Starting from scratch</option>
                    <option value="intermediate">Intermediate — Solid 3-Ball Cascade</option>
                    <option value="advanced">Advanced — Pro patterns & numbers</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="profile-goal-select"
                    className="block text-xs font-bold text-slate-800"
                  >
                    Main Goal
                  </label>
                  <select
                    id="profile-goal-select"
                    value={editGoal}
                    onChange={(e) => setEditGoal(e.target.value as UserGoal)}
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-600"
                  >
                    <option value="basics">Master clean fundamentals</option>
                    <option value="tricks">Unlock Skill Tree tricks</option>
                    <option value="fitness">Daily routine & focus</option>
                    <option value="records">Beat personal records</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="w-full min-h-[46px] rounded-xl bg-red-600 text-white text-sm font-bold hover:bg-red-700 transition-colors"
                >
                  Save Changes
                </button>

                {profileSavedMsg && (
                  <p className="text-xs font-bold text-red-700 text-center">
                    {profileSavedMsg}
                  </p>
                )}
              </form>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

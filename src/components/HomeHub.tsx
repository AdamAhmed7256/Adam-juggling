import {
  Camera,
  CheckCircle2,
  Circle,
  Play,
  Sliders,
} from 'lucide-react';
import { BALL_SKINS, SKILLS_TREE } from '../data/jugglingData';
import {
  getDailyMissions,
  getTodayDateStr,
  type PersonalRecordEntry,
  type UserProfile,
} from '../utils/progressLogic';
import {
  CandyCaneIcon,
  ChristmasOrnamentIcon,
  ChristmasStockingIcon,
  ChristmasTreeIcon,
  HollySprigIcon,
  PeppermintLollipopIcon,
  SnowflakeIcon,
} from './ChristmasDecor';

interface HomeHubProps {
  profile: UserProfile;
  records: PersonalRecordEntry[];
  onNavigate: (tab: 'home' | 'tree' | 'lab' | 'camera' | 'records') => void;
  onCompleteMission: (missionId: string) => void;
  onOpenSkillInTree: (skillId: string) => void;
}

const LEVEL_LABELS: Record<UserProfile['level'], string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
};

const DAY_NAMES_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function HomeHub({
  profile,
  records,
  onNavigate,
  onCompleteMission,
  onOpenSkillInTree,
}: HomeHubProps) {
  const todayStr = getTodayDateStr();
  const missions = getDailyMissions(todayStr, profile.level);
  const completedToday =
    profile.completedMissionsDate === todayStr ? profile.completedMissionIds : [];

  const activeBall =
    BALL_SKINS.find((b) => b.id === profile.selectedBallSkin) || BALL_SKINS[0];

  const nextSkill =
    SKILLS_TREE.find(
      (s) =>
        profile.unlockedSkills.includes(s.id) &&
        !profile.masteredSkills.includes(s.id),
    ) || SKILLS_TREE[2];

  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const dateStr = getTodayDateStr(d);
    return {
      dateStr,
      dayNum: d.getDate(),
      dayLabel: DAY_NAMES_EN[d.getDay()],
      practiced: profile.dailyHistory.includes(dateStr),
      isToday: dateStr === todayStr,
    };
  });

  const bestThrowEver = records.reduce((max, r) => Math.max(max, r.throws), 0);

  return (
    <div className="space-y-6">
      {/* Festive Red & White Lollipop & Christmas Hero Banner */}
      <div className="candy-box-frame rounded-[28px]">
        <section className="candy-box-inner rounded-[24px] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch relative">
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-5 relative">
            <div className="space-y-3">
              <div className="text-xs font-bold text-red-700 flex flex-wrap items-center gap-2">
                <PeppermintLollipopIcon className="w-5 h-6 shrink-0" />
                <span>Welcome, {profile.displayName}</span>
                <span aria-hidden="true">·</span>
                <span>Level: {LEVEL_LABELS[profile.level]}</span>
                <span aria-hidden="true">·</span>
                <span>Streak: {profile.streak} {profile.streak === 1 ? 'day' : 'days'}</span>
                <CandyCaneIcon className="w-4 h-5 shrink-0 hidden sm:inline-block" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-snug">
                Christmas Challenge: Sharpen your skills & beat your PR
              </h1>
              <p className="text-sm text-slate-700 leading-relaxed max-w-xl">
                Train with the interactive Stick Man coach on the Skill Tree, study patterns in Juggling Lab, and track your daily throws with the live camera counter.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('camera')}
                className="min-h-[48px] px-6 py-3 rounded-xl bg-red-600 text-white font-bold text-sm hover:bg-red-700 transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 shadow-sm"
              >
                <Camera className="w-4 h-4" aria-hidden="true" />
                <span>Start Throw Counter</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('lab')}
                className="min-h-[48px] px-5 py-3 rounded-xl border-2 border-red-200 bg-white text-red-800 font-bold text-sm hover:bg-red-50 transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <Sliders className="w-4 h-4" aria-hidden="true" />
                <span>Open Juggling Lab</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[200px] bg-red-100">
            <img
              src="/src/assets/images/hero_lollipop_christmas_1797541954748.jpg"
              alt="Christmas peppermint lollipops, candy canes, and red and white juggling balls"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover lg:absolute lg:inset-0"
            />
          </div>
        </section>
      </div>

      {/* Top 3-column Summary Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="candy-card rounded-2xl overflow-hidden">
          <div className="h-1.5 w-full candy-cane-strip" aria-hidden="true" />
          <div className="p-5 flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold text-red-800/80">Daily Streak</div>
              <div className="text-2xl font-extrabold text-slate-900 tabular-nums mt-1">
                {profile.streak}{' '}
                <span className="text-sm font-semibold text-red-700">
                  {profile.streak === 1 ? 'day' : 'days'}
                </span>
              </div>
            </div>
            <div className="w-12 h-12 rounded-2xl peppermint-surface flex items-center justify-center shrink-0">
              <ChristmasStockingIcon className="w-8 h-9" />
            </div>
          </div>
        </div>

        <div className="candy-card rounded-2xl overflow-hidden">
          <div className="h-1.5 w-full candy-cane-strip" aria-hidden="true" />
          <div className="p-5 flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold text-red-800/80">Total Logged Throws</div>
              <div className="text-2xl font-extrabold text-slate-900 tabular-nums mt-1">
                {profile.totalThrows.toLocaleString('en-US')}
              </div>
            </div>
            <div className="w-12 h-12 rounded-2xl peppermint-surface flex items-center justify-center shrink-0">
              <PeppermintLollipopIcon className="w-8 h-9" />
            </div>
          </div>
        </div>

        <div className="candy-card rounded-2xl overflow-hidden">
          <div className="h-1.5 w-full candy-cane-strip" aria-hidden="true" />
          <div className="p-5 flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold text-red-800/80">Best Personal Record</div>
              <div className="text-2xl font-extrabold text-slate-900 tabular-nums mt-1">
                {bestThrowEver} <span className="text-sm font-semibold text-red-700">throws</span>
              </div>
            </div>
            <div className="w-12 h-12 rounded-2xl peppermint-surface flex items-center justify-center shrink-0">
              <ChristmasOrnamentIcon className="w-8 h-9" />
            </div>
          </div>
        </div>
      </section>

      {/* Main 2-column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 candy-card rounded-3xl overflow-hidden">
          <div className="h-1.5 w-full candy-cane-strip" aria-hidden="true" />
          <div className="p-6 space-y-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <ChristmasTreeIcon className="w-5 h-5 shrink-0" />
                  <span>Daily Challenges & Missions</span>
                  <HollySprigIcon className="w-6 h-5 shrink-0" />
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  Complete at least one mission every day to keep your streak alive ({completedToday.length}/{missions.length} done)
                </p>
              </div>
              <CandyCaneIcon className="w-6 h-8 shrink-0 hidden sm:block" />
            </div>

            <div className="divide-y divide-red-200/70">
              {missions.map((mission) => {
                const done = completedToday.includes(mission.id);
                return (
                  <div
                    key={mission.id}
                    className="py-4 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="text-sm font-bold text-slate-900">
                        {mission.title}
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {mission.description}
                      </p>
                      <div className="text-xs text-red-700 font-medium">
                        {mission.xpLabel} · Goal: {mission.targetCount} {mission.unit}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onCompleteMission(mission.id)}
                      disabled={done}
                      aria-label={done ? `${mission.title} completed` : `Complete ${mission.title}`}
                      className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                        done
                          ? 'bg-red-100 text-red-800 border border-red-300'
                          : 'bg-red-600 text-white hover:bg-red-700 shadow-xs'
                      }`}
                    >
                      {done ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                          <span>Done</span>
                        </>
                      ) : (
                        <>
                          <Circle className="w-4 h-4" aria-hidden="true" />
                          <span>Complete</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <div className="lg:col-span-5 space-y-6">
          <section className="candy-card rounded-3xl overflow-hidden">
            <div className="h-1.5 w-full candy-cane-strip" aria-hidden="true" />
            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-1.5">
                  <SnowflakeIcon className="w-4 h-4 text-red-600 shrink-0" />
                  <span>Weekly Progress</span>
                </h2>
                <span className="text-xs font-semibold text-red-800 tabular-nums">
                  {profile.dailyHistory.length} practice {profile.dailyHistory.length === 1 ? 'day' : 'days'}
                </span>
              </div>
              <div className="grid grid-cols-7 gap-2">
                {weekDays.map((day) => (
                  <div
                    key={day.dateStr}
                    className={`rounded-2xl py-2.5 px-1 text-center border transition-colors ${
                      day.practiced
                        ? 'bg-red-600 border-red-700 text-white shadow-xs'
                        : day.isToday
                          ? 'peppermint-surface border-red-400 text-red-900'
                          : 'bg-red-50/50 border-red-200/80 text-slate-600'
                    }`}
                  >
                    <div className="text-[11px] font-medium">{day.dayLabel}</div>
                    <div className="text-sm font-bold tabular-nums mt-1">{day.dayNum}</div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="candy-card rounded-3xl overflow-hidden">
            <div className="h-1.5 w-full candy-cane-strip" aria-hidden="true" />
            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs text-red-700 font-bold flex items-center gap-1.5">
                    <PeppermintLollipopIcon className="w-4 h-5 shrink-0" />
                    <span>Next Skill Tree Lesson (Stick Man)</span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mt-0.5">
                    {nextSkill.name}
                  </h3>
                  <div className="text-xs text-slate-600 mt-0.5">
                    {nextSkill.balls} {nextSkill.balls === 1 ? 'ball' : 'balls'} · {nextSkill.difficulty}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenSkillInTree(nextSkill.id)}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-bold hover:bg-red-700 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Open Lesson</span>
                </button>
              </div>

              <div className="pt-3 border-t border-red-200/70 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  {activeBall.previewImage ? (
                    <img
                      src={activeBall.previewImage}
                      alt={activeBall.name}
                      referrerPolicy="no-referrer"
                      className="w-11 h-11 rounded-full object-cover border-2 border-red-200 shrink-0"
                    />
                  ) : (
                    <div
                      className="w-11 h-11 rounded-full border-2 border-red-200 shrink-0"
                      style={{
                        background: `linear-gradient(135deg, ${activeBall.primaryColor}, ${activeBall.secondaryColor})`,
                      }}
                    />
                  )}
                  <div className="min-w-0">
                    <div className="text-xs text-slate-500">Selected Balls</div>
                    <div className="text-sm font-bold text-slate-900 truncate">
                      {activeBall.name}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('lab')}
                  className="min-h-[44px] px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100/70 rounded-xl transition-colors whitespace-nowrap shrink-0"
                >
                  Change Balls
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

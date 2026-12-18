import { useState } from 'react';
import { ArrowRight, Check, Sparkles, Target, Trophy, User } from 'lucide-react';
import type { SkillLevel, UserGoal } from '../data/jugglingData';
import {
  ChristmasPageAtmosphere,
  ChristmasTopGarland,
  PeppermintLollipopIcon,
} from './ChristmasDecor';

interface OnboardingWizardProps {
  initialName?: string;
  onComplete: (data: { displayName: string; level: SkillLevel; goal: UserGoal }) => void;
  onGoogleSignIn?: () => Promise<void>;
  isSigningIn?: boolean;
  signedInEmail?: string | null;
}

const LEVELS: { id: SkillLevel; title: string; subtitle: string }[] = [
  {
    id: 'beginner',
    title: 'Beginner — Starting from scratch',
    subtitle: 'I have not mastered 3 balls yet and want step-by-step drills from 1 ball.',
  },
  {
    id: 'intermediate',
    title: 'Intermediate — Solid 3-Ball Cascade',
    subtitle: 'I can run a steady cascade and want Reverse Cascade, Half Shower, and Mills Mess.',
  },
  {
    id: 'advanced',
    title: 'Advanced — Pro patterns & numbers',
    subtitle: 'Training 4 and 5 balls and pushing for higher personal throw records.',
  },
];

const GOALS: { id: UserGoal; title: string; detail: string }[] = [
  { id: 'basics', title: 'Master clean fundamentals', detail: 'Build consistent cascade rhythm and control.' },
  { id: 'tricks', title: 'Unlock Skill Tree tricks', detail: 'Progress through branching patterns step by step.' },
  { id: 'fitness', title: 'Daily routine & focus', detail: 'Keep a daily streak and sharpen hand-eye coordination.' },
  { id: 'records', title: 'Beat personal records', detail: 'Track your highest runs with the camera throw counter.' },
];

export function OnboardingWizard({
  initialName = '',
  onComplete,
  onGoogleSignIn,
  isSigningIn = false,
  signedInEmail,
}: OnboardingWizardProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [displayName, setDisplayName] = useState(initialName || 'Adam');
  const [level, setLevel] = useState<SkillLevel>('beginner');
  const [goal, setGoal] = useState<UserGoal>('basics');
  const [nameError, setNameError] = useState('');

  function handleNextFromStep1() {
    const trimmed = displayName.trim();
    if (!trimmed) {
      setNameError('Please enter your name to continue');
      return;
    }
    setNameError('');
    setStep(2);
  }

  function handleFinish() {
    const trimmed = displayName.trim() || 'Adam';
    onComplete({ displayName: trimmed, level, goal });
  }

  return (
    <div className="min-h-screen christmas-candy-bg flex flex-col justify-center px-4 py-8 relative">
      <ChristmasPageAtmosphere />
      <div className="relative z-10 max-w-xl w-full mx-auto candy-box-frame rounded-[28px]">
        <div className="candy-box-inner rounded-[24px] overflow-hidden">
          <ChristmasTopGarland />
          <div className="p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between gap-4 border-b border-red-200 pb-4">
              <div>
                <h1 className="text-2xl font-extrabold text-red-600 tracking-tight flex items-center gap-2 font-display">
                  <PeppermintLollipopIcon className="w-7 h-8 shrink-0" />
                  <span>Adam juggling</span>
                </h1>
                <p className="text-xs text-slate-600 mt-1">
                  One-time setup · Step {step} of 3
                </p>
              </div>
              <div className="flex items-center gap-1.5" aria-hidden="true">
                {[1, 2, 3].map((n) => (
                  <span
                    key={n}
                    className={`h-2 rounded-full transition-all ${
                      n <= step ? 'w-7 bg-red-600' : 'w-2.5 bg-red-100'
                    }`}
                  />
                ))}
              </div>
            </div>

            {step === 1 && (
              <div className="space-y-5">
                <div className="space-y-2">
                  <h2 className="text-xl font-bold text-slate-900">
                    Welcome to your juggling journey
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Answer these quick questions once—your level and goal are saved automatically so you won&apos;t see this setup again.
                  </p>
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="onboarding-name"
                    className="block text-sm font-semibold text-slate-800"
                  >
                    Your name or nickname
                  </label>
                  <div className="relative">
                    <User
                      className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="onboarding-name"
                      type="text"
                      value={displayName}
                      onChange={(e) => {
                        setDisplayName(e.target.value);
                        if (nameError) setNameError('');
                      }}
                      maxLength={50}
                      placeholder="e.g. Adam"
                      className="w-full min-h-[48px] pl-10 pr-4 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-red-600"
                    />
                  </div>
                  {nameError && (
                    <p className="text-xs font-medium text-red-600">{nameError}</p>
                  )}
                </div>

                {onGoogleSignIn && !signedInEmail && (
                  <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <p className="text-xs text-slate-500">
                      Optional: connect Google to sync your progress across devices.
                    </p>
                    <button
                      type="button"
                      onClick={() => void onGoogleSignIn()}
                      disabled={isSigningIn}
                      className="min-h-[44px] px-4 py-2 rounded-xl border border-red-200 bg-red-50/70 text-red-800 text-xs font-semibold hover:bg-red-100 transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
                    >
                      {isSigningIn ? 'Connecting...' : 'Connect Google'}
                    </button>
                  </div>
                )}

                {signedInEmail && (
                  <p className="text-xs font-medium text-red-700">
                    Cloud synced with: {signedInEmail}
                  </p>
                )}

                <button
                  type="button"
                  onClick={handleNextFromStep1}
                  className="w-full min-h-[48px] rounded-xl bg-red-600 text-white font-bold text-sm hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
                >
                  <span>Next: Choose your level</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <div className="space-y-1">
                  <h2 className="text-xl font-bold text-slate-900">
                    What is your current juggling level?
                  </h2>
                  <p className="text-sm text-slate-600">
                    We&apos;ll tailor your Skill Tree and daily missions to match your experience.
                  </p>
                </div>

                <div className="space-y-3" role="radiogroup" aria-label="Juggling level">
                  {LEVELS.map((item) => {
                    const selected = level === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => setLevel(item.id)}
                        className={`w-full text-left p-4 rounded-2xl border transition-all min-h-[64px] flex items-start justify-between gap-3 ${
                          selected
                            ? 'border-red-600 bg-red-50/70'
                            : 'border-slate-200 bg-white hover:border-red-300'
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="text-sm font-bold text-slate-900">
                            {item.title}
                          </div>
                          <div className="text-xs text-slate-600 leading-relaxed">
                            {item.subtitle}
                          </div>
                        </div>
                        <span
                          className={`w-6 h-6 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                            selected
                              ? 'bg-red-600 border-red-600 text-white'
                              : 'border-slate-300 bg-white'
                          }`}
                        >
                          {selected && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="min-h-[48px] px-5 rounded-xl border border-slate-200 text-slate-700 font-semibold text-sm hover:bg-slate-50 transition-colors"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="flex-1 min-h-[48px] rounded-xl bg-red-600 text-white font-bold text-sm hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
                  >
                    <span>Next: Main goal</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-5">
                <div className="space-y-1">
                  <h2 className="text-xl font-bold text-slate-900">
                    What is your main training goal?
                  </h2>
                  <p className="text-sm text-slate-600">
                    Pick a focus for your daily challenges—you can change this anytime in Records & Profile.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="radiogroup" aria-label="Main goal">
                  {GOALS.map((g, idx) => {
                    const selected = goal === g.id;
                    const Icon = idx === 0 ? Target : idx === 1 ? Sparkles : idx === 2 ? User : Trophy;
                    return (
                      <button
                        key={g.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => setGoal(g.id)}
                        className={`text-left p-4 rounded-2xl border transition-all min-h-[88px] flex flex-col justify-between gap-2 ${
                          selected
                            ? 'border-red-600 bg-red-50/70'
                            : 'border-slate-200 bg-white hover:border-red-300'
                        }`}
                      >
                        <div className="flex items-center justify-between w-full">
                          <Icon
                            className={`w-5 h-5 ${selected ? 'text-red-700' : 'text-slate-400'}`}
                            aria-hidden="true"
                          />
                          <span
                            className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                              selected
                                ? 'bg-red-600 border-red-600 text-white'
                                : 'border-slate-300 bg-white'
                            }`}
                          >
                            {selected && <Check className="w-3 h-3" aria-hidden="true" />}
                          </span>
                        </div>
                        <div>
                          <div className="text-sm font-bold text-slate-900">{g.title}</div>
                          <div className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                            {g.detail}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="min-h-[48px] px-5 rounded-xl border border-slate-200 text-slate-700 font-semibold text-sm hover:bg-slate-50 transition-colors"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={handleFinish}
                    className="flex-1 min-h-[48px] rounded-xl bg-red-600 text-white font-bold text-sm hover:bg-red-700 transition-colors"
                  >
                    Save & Start Training
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Lock,
  Pause,
  Play,
  Sliders,
  Unlock,
  X,
} from 'lucide-react';
import {
  SKILLS_TREE,
  type BallSkinId,
  type JugglingSkill,
} from '../data/jugglingData';
import type { PersonalRecordEntry, UserProfile } from '../utils/progressLogic';
import { computeBestRecordsByTrick } from '../utils/progressLogic';
import { JugglingCanvas } from './JugglingCanvas';
import {
  CandyCaneIcon,
  ChristmasOrnamentIcon,
  ChristmasTreeIcon,
  HollySprigIcon,
  PeppermintLollipopIcon,
} from './ChristmasDecor';

interface SkillTreeViewProps {
  profile: UserProfile;
  records: PersonalRecordEntry[];
  initialSkillId?: string | null;
  onClearInitialSkill?: () => void;
  onMasterSkill: (skillId: string, throwsLogged: number) => void;
  onOpenInLab: (skill: JugglingSkill) => void;
}

const TIERS = [0, 1, 2, 3, 4, 5];

export function SkillTreeView({
  profile,
  records,
  initialSkillId,
  onClearInitialSkill,
  onMasterSkill,
  onOpenInLab,
}: SkillTreeViewProps) {
  const [selectedSkill, setSelectedSkill] = useState<JugglingSkill | null>(() =>
    initialSkillId
      ? SKILLS_TREE.find((s) => s.id === initialSkillId) || null
      : null,
  );
  const [videoPlaying, setVideoPlaying] = useState(true);
  const [slowMo, setSlowMo] = useState(false);
  const [activeLessonStep, setActiveLessonStep] = useState(0);

  // Stage Camera Check state
  const [cameraCheckOpen, setCameraCheckOpen] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [stageThrows, setStageThrows] = useState(0);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    if (initialSkillId) {
      const found = SKILLS_TREE.find((s) => s.id === initialSkillId);
      if (found) setSelectedSkill(found);
      onClearInitialSkill?.();
    }
  }, [initialSkillId, onClearInitialSkill]);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const bestMap = new Map(
    computeBestRecordsByTrick(records).map((b) => [b.trickId, b.bestThrows]),
  );

  function stopCamera() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  }

  async function startStageCamera() {
    setCameraError('');
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError('Your browser does not support camera capture here. You can log practice throws below to pass this stage.');
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraActive(true);
    } catch {
      setCameraError(
        'Camera access was denied or no camera is connected. Grant permission or log your completed throws below.',
      );
    }
  }

  function openSkillModal(skill: JugglingSkill) {
    setSelectedSkill(skill);
    setVideoPlaying(true);
    setSlowMo(false);
    setActiveLessonStep(0);
    setCameraCheckOpen(false);
    setStageThrows(0);
    setCameraError('');
    stopCamera();
  }

  function closeSkillModal() {
    stopCamera();
    setSelectedSkill(null);
    setCameraCheckOpen(false);
  }

  function handleCompleteStage() {
    if (!selectedSkill) return;
    const logged = Math.max(selectedSkill.targetThrowsToPass, stageThrows);
    onMasterSkill(selectedSkill.id, logged);
    stopCamera();
    setCameraCheckOpen(false);
  }

  const masteredCount = profile.masteredSkills.length;

  return (
    <div className="space-y-6">
      {/* Header Summary */}
      <div className="candy-box-frame rounded-[28px]">
        <section className="candy-box-inner rounded-[24px] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <PeppermintLollipopIcon className="w-9 h-11 shrink-0 mt-0.5" />
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                Interactive Skill Tree
              </h1>
              <p className="text-sm text-slate-600 mt-1">
                Start with Cascade and branch out to Reverse Cascade, Half Shower, Mills Mess, and 4 & 5 balls.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm font-bold text-red-700 tabular-nums whitespace-nowrap shrink-0">
            <ChristmasTreeIcon className="w-5 h-5 shrink-0" />
            <span>Mastered: {masteredCount} / {SKILLS_TREE.length}</span>
          </div>
        </section>
      </div>

      {/* Visual Skill Tree Map */}
      <section className="candy-card rounded-3xl overflow-hidden">
        <div className="h-2 w-full candy-cane-strip" aria-hidden="true" />
        <div className="p-4 sm:p-8 overflow-x-auto">
          <div className="min-w-[600px] max-w-4xl mx-auto relative space-y-6">
            {/* Branch Labels with Festive Accents */}
            <div className="flex items-center justify-between text-xs font-bold text-red-800 border-b border-red-200 pb-3">
              <span className="flex items-center gap-1.5">
                <CandyCaneIcon className="w-4 h-5 shrink-0" />
                <span>Reverse & Shower Branch</span>
              </span>
              <span className="flex items-center gap-1.5">
                <PeppermintLollipopIcon className="w-4 h-5 shrink-0" />
                <span>Core Path & Mills Mess</span>
              </span>
              <span className="flex items-center gap-1.5">
                <ChristmasOrnamentIcon className="w-4 h-5 shrink-0" />
                <span>Multiball Branch (4 & 5 Balls)</span>
              </span>
            </div>

            {TIERS.map((tier) => {
              const tierSkills = SKILLS_TREE.filter((s) => s.tier === tier);
              return (
                <div key={tier} className="relative">
                  {tier > 0 && tier !== 3 && (
                    <div
                      className="flex justify-center -mt-4 mb-2 text-red-400"
                      aria-hidden="true"
                    >
                      <svg width="24" height="20" viewBox="0 0 24 20" fill="none">
                        <path
                          d="M12 0V16M12 16L6 10M12 16L18 10"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                  )}

                  {tier === 3 && (
                    <div
                      className="w-full -mt-4 mb-2 text-red-400"
                      aria-hidden="true"
                    >
                      <svg
                        viewBox="0 0 600 32"
                        className="w-full h-8"
                        preserveAspectRatio="none"
                        fill="none"
                      >
                        <path
                          d="M300 0V14M100 14H500M100 14V30M300 14V30M500 14V30"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                  )}

                  <div className="grid grid-cols-3 gap-4 items-stretch">
                    {[0, 1, 2].map((col) => {
                      const skill = tierSkills.find((s) => s.column === col);
                      if (!skill) {
                        return <div key={col} aria-hidden="true" />;
                      }

                      const isMastered = profile.masteredSkills.includes(skill.id);
                      const isUnlocked =
                        profile.unlockedSkills.includes(skill.id) || isMastered;
                      const best = bestMap.get(skill.id);

                      return (
                        <button
                          key={skill.id}
                          type="button"
                          onClick={() => openSkillModal(skill)}
                          className={`text-left p-4 rounded-2xl border-2 transition-all min-h-[112px] flex flex-col justify-between gap-2 ${
                            isMastered
                              ? 'bg-red-600 border-red-700 text-white shadow-sm'
                              : isUnlocked
                                ? 'peppermint-surface border-red-400 text-slate-900 hover:bg-red-100/70'
                                : 'bg-rose-50/60 border-red-200/70 text-slate-500 hover:border-red-300'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 w-full">
                            <span
                              className={`text-[11px] font-semibold flex items-center gap-1 ${
                                isMastered
                                  ? 'text-red-100'
                                  : isUnlocked
                                    ? 'text-red-800'
                                    : 'text-slate-500'
                              }`}
                            >
                              {isMastered ? (
                                <>
                                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>Mastered</span>
                                </>
                              ) : isUnlocked ? (
                                <>
                                  <Unlock className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>Unlocked</span>
                                </>
                              ) : (
                                <>
                                  <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>Locked (Preview)</span>
                                </>
                              )}
                            </span>
                            <span
                              className={`font-mono text-xs font-bold tabular-nums ${
                                isMastered ? 'text-white' : 'text-slate-600'
                              }`}
                            >
                              {skill.balls}B
                            </span>
                          </div>

                          <div>
                            <div className="text-sm font-extrabold leading-snug font-display">
                              {skill.name}
                            </div>
                            <div
                              className={`text-xs mt-0.5 ${
                                isMastered ? 'text-red-100' : 'text-slate-500'
                              }`}
                            >
                              {skill.difficulty} · Siteswap {skill.siteswap}
                            </div>
                          </div>

                          <div
                            className={`text-[11px] tabular-nums ${
                              isMastered ? 'text-red-50' : 'text-slate-500'
                            }`}
                          >
                            {best ? `Best PR: ${best} throws` : `Goal: ${skill.targetThrowsToPass} throws`}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Skill Detail Modal: Video Lesson + Drills + Camera Stage Check */}
      {selectedSkill && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="skill-modal-title"
        >
          <div className="candy-card w-full max-w-2xl rounded-t-3xl sm:rounded-3xl max-h-[92vh] overflow-y-auto overflow-x-hidden">
            <div className="h-2.5 w-full candy-cane-strip sticky top-0 z-10" aria-hidden="true" />
            <div className="p-6 space-y-5">
              {/* Drag handle on mobile */}
              <div className="w-10 h-1.5 bg-red-200 rounded-full mx-auto sm:hidden" />

              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-xs font-semibold text-red-700">
                    {selectedSkill.balls} {selectedSkill.balls === 1 ? 'Ball' : 'Balls'} · {selectedSkill.difficulty} · Siteswap {selectedSkill.siteswap}
                  </div>
                  <h2
                    id="skill-modal-title"
                    className="text-xl font-extrabold text-slate-900 mt-1"
                  >
                    {selectedSkill.name}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={closeSkillModal}
                  aria-label="Close skill lesson"
                  className="min-h-[44px] min-w-[44px] rounded-xl border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              <p className="text-sm text-slate-600 leading-relaxed">
                {selectedSkill.summary}
              </p>

              {/* Animated Interactive Stick Man Video Lesson Player */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                    <HollySprigIcon className="w-6 h-5 shrink-0" />
                    <span>Interactive Stick Man Coach</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSlowMo((s) => !s)}
                      className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                        slowMo
                          ? 'bg-red-600 text-white border-red-600'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {slowMo ? 'Slow 0.5x' : '1.0x Speed'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setVideoPlaying((p) => !p)}
                      aria-label={videoPlaying ? 'Pause lesson animation' : 'Play lesson animation'}
                      className="min-h-[40px] px-3 py-1.5 rounded-xl bg-red-50 text-red-800 text-xs font-bold flex items-center gap-1.5 hover:bg-red-100"
                    >
                      {videoPlaying ? (
                        <>
                          <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Pause</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Play</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className="relative">
                  <JugglingCanvas
                    siteswap={selectedSkill.siteswap}
                    style={selectedSkill.style}
                    speed={(slowMo ? 0.5 : 1.0) * selectedSkill.defaultSpeed}
                    heightScale={1.12}
                    ballSkin={profile.selectedBallSkin as BallSkinId}
                    playing={videoPlaying}
                    showTrails
                    stickManMode
                    heightClass="h-[290px] sm:h-[310px]"
                    testId="lesson-video-canvas"
                  />
                  {/* Live coaching subtitle bar at bottom of video */}
                  <div className="mt-2 p-3.5 rounded-2xl peppermint-surface text-left">
                    <div className="text-xs font-bold text-red-800">
                      Step {activeLessonStep + 1}:{' '}
                      {selectedSkill.videoLessonSteps[activeLessonStep]?.title}
                    </div>
                    <p className="text-xs text-slate-700 mt-1 leading-relaxed">
                      {selectedSkill.videoLessonSteps[activeLessonStep]?.cue}
                    </p>
                  </div>
                </div>

                {/* Step selector tabs */}
                <div className="grid grid-cols-3 gap-2">
                  {selectedSkill.videoLessonSteps.map((st, idx) => (
                    <button
                      key={st.title}
                      type="button"
                      onClick={() => setActiveLessonStep(idx)}
                      className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                        activeLessonStep === idx
                          ? 'bg-red-600 text-white border-red-600'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {idx + 1}. {st.title}
                    </button>
                  ))}
                </div>
              </div>

              {/* Common Mistake Warning */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed">
                <span className="font-bold text-slate-900">Common mistake to avoid: </span>
                {selectedSkill.commonMistake}
              </div>

              {/* Camera Stage Pass Verification */}
              {!cameraCheckOpen ? (
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCameraCheckOpen(true);
                      void startStageCamera();
                    }}
                    className="flex-1 min-h-[48px] px-5 py-3 rounded-xl bg-red-600 text-white font-bold text-sm hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
                  >
                    <Camera className="w-4 h-4" aria-hidden="true" />
                    <span>Camera Check to Unlock Next Skill</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onOpenInLab(selectedSkill);
                      closeSkillModal();
                    }}
                    className="min-h-[48px] px-5 py-3 rounded-xl border border-slate-200 text-slate-700 font-semibold text-sm hover:bg-slate-50 transition-colors flex items-center justify-center gap-2"
                  >
                    <Sliders className="w-4 h-4" aria-hidden="true" />
                    <span>Try in Juggling Lab</span>
                  </button>
                </div>
              ) : (
                <div className="border border-red-200 bg-red-50/40 rounded-2xl p-4 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">
                        Live Camera Skill Verification
                      </h3>
                      <p className="text-xs text-slate-600">
                        Film yourself landing {selectedSkill.targetThrowsToPass} steady throws to unlock the next branch.
                      </p>
                    </div>
                    <div className="text-lg font-extrabold text-red-700 tabular-nums">
                      {stageThrows} / {selectedSkill.targetThrowsToPass}
                    </div>
                  </div>

                  <div className="relative rounded-2xl overflow-hidden bg-slate-900 aspect-video max-h-[220px] w-full flex items-center justify-center">
                    <video
                      ref={videoRef}
                      muted
                      playsInline
                      className={`w-full h-full object-cover scale-x-[-1] ${
                        cameraActive ? 'block' : 'hidden'
                      }`}
                    />
                    {!cameraActive && (
                      <div className="p-4 text-center text-white text-xs space-y-2">
                        <Camera className="w-7 h-7 mx-auto text-red-400" aria-hidden="true" />
                        <p>{cameraError || 'Starting camera...'}</p>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {!cameraActive && (
                      <button
                        type="button"
                        onClick={() => void startStageCamera()}
                        className="min-h-[44px] px-4 py-2 rounded-xl border border-red-300 bg-white text-red-800 text-xs font-bold hover:bg-red-50"
                      >
                        Enable Camera
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        setStageThrows((c) =>
                          Math.min(selectedSkill.targetThrowsToPass, c + 5),
                        )
                      }
                      className="min-h-[44px] px-4 py-2 rounded-xl border border-red-300 bg-white text-red-800 text-xs font-bold hover:bg-red-50"
                    >
                      Log +5 Clean Throws
                    </button>
                    <button
                      type="button"
                      onClick={handleCompleteStage}
                      className="flex-1 min-h-[44px] px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-bold hover:bg-red-700"
                    >
                      Pass Skill & Unlock Next
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

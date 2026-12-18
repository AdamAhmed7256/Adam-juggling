import { useEffect, useRef, useState } from 'react';
import {
  Camera,
  CameraOff,
  CheckCircle2,
  RotateCcw,
  Save,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { SKILLS_TREE } from '../data/jugglingData';
import {
  evaluateThrowDetectionSample,
  type ThrowDetectorState,
} from '../utils/progressLogic';
import {
  CandyCaneIcon,
  ChristmasOrnamentIcon,
  PeppermintLollipopIcon,
} from './ChristmasDecor';

interface ThrowCounterViewProps {
  onSaveThrowsToRecord: (opts: {
    trickId: string;
    trickName: string;
    balls: number;
    throws: number;
  }) => void;
}

export function ThrowCounterView({ onSaveThrowsToRecord }: ThrowCounterViewProps) {
  const [selectedTrickId, setSelectedTrickId] = useState('3_ball_cascade');
  const [cameraRunning, setCameraRunning] = useState(false);
  const [countingActive, setCountingActive] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [throwCount, setThrowCount] = useState(0);
  const [motionLevel, setMotionLevel] = useState(0);
  const [sensitivity, setSensitivity] = useState<'low' | 'medium' | 'high'>('medium');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [savedNotice, setSavedNotice] = useState('');

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const analysisCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const prevFrameRef = useRef<Uint8ClampedArray | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const detectorRef = useRef<ThrowDetectorState>({
    lastPeakTimeMs: 0,
    wasAboveThreshold: false,
    totalCount: 0,
  });

  const sensitivityThreshold =
    sensitivity === 'high' ? 0.14 : sensitivity === 'medium' ? 0.22 : 0.34;

  const selectedTrick =
    SKILLS_TREE.find((s) => s.id === selectedTrickId) || SKILLS_TREE[2];

  function playClickBeep() {
    if (!soundEnabled) return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 720;
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.07);
      window.setTimeout(() => void ctx.close(), 120);
    } catch {
      // Ignore audio blocks
    }
  }

  function stopCamera() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraRunning(false);
    setCountingActive(false);
    prevFrameRef.current = null;
  }

  async function startCamera() {
    setCameraError('');
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError(
          'Camera is not supported in this browser. You can use the manual throw buttons below.',
        );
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
      setCameraRunning(true);
      setCountingActive(true);
    } catch {
      setCameraError(
        'Unable to open camera (please allow camera permission or connect a webcam). You can still test with the manual throw buttons below.',
      );
    }
  }

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  useEffect(() => {
    if (!cameraRunning) return;
    let rafId = 0;
    let lastSampleMs = 0;

    if (!analysisCanvasRef.current) {
      analysisCanvasRef.current = document.createElement('canvas');
      analysisCanvasRef.current.width = 160;
      analysisCanvasRef.current.height = 120;
    }

    const tick = (now: number) => {
      const video = videoRef.current;
      const overlay = overlayCanvasRef.current;
      const analysis = analysisCanvasRef.current;

      if (video && video.readyState >= 2 && analysis && overlay) {
        if (overlay.width !== video.videoWidth || overlay.height !== video.videoHeight) {
          overlay.width = video.videoWidth || 640;
          overlay.height = video.videoHeight || 480;
        }
        const octx = overlay.getContext('2d');
        if (octx) {
          octx.save();
          octx.translate(overlay.width, 0);
          octx.scale(-1, 1);
          octx.drawImage(video, 0, 0, overlay.width, overlay.height);
          octx.restore();

          const zx = overlay.width * 0.16;
          const zy = overlay.height * 0.12;
          const zw = overlay.width * 0.68;
          const zh = overlay.height * 0.48;
          octx.strokeStyle = countingActive ? '#EF4444' : '#94A3B8';
          octx.lineWidth = 3;
          octx.setLineDash([8, 6]);
          octx.strokeRect(zx, zy, zw, zh);
          octx.setLineDash([]);
        }

        if (countingActive && now - lastSampleMs >= 50) {
          lastSampleMs = now;
          const actx = analysis.getContext('2d', { willReadFrequently: true });
          if (actx) {
            actx.drawImage(video, 0, 0, 160, 120);
            const imgData = actx.getImageData(26, 14, 108, 58).data;
            const prev = prevFrameRef.current;
            if (prev && prev.length === imgData.length) {
              let changedPixels = 0;
              const totalPixels = imgData.length / 4;
              for (let i = 0; i < imgData.length; i += 4) {
                const diff =
                  Math.abs(imgData[i] - prev[i]) +
                  Math.abs(imgData[i + 1] - prev[i + 1]) +
                  Math.abs(imgData[i + 2] - prev[i + 2]);
                if (diff > 68) {
                  changedPixels++;
                }
              }
              const score = Math.min(1, (changedPixels / totalPixels) * 3.5);
              setMotionLevel(score);

              const result = evaluateThrowDetectionSample(detectorRef.current, {
                motionScore: score,
                threshold: sensitivityThreshold,
                timestampMs: performance.now(),
                minCooldownMs: 260,
              });
              detectorRef.current = result.nextState;
              if (result.incremented) {
                setThrowCount(result.nextState.totalCount);
                playClickBeep();
              }
            }
            prevFrameRef.current = new Uint8ClampedArray(imgData);
          }
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [cameraRunning, countingActive, sensitivityThreshold, soundEnabled]);

  function handleResetCounter() {
    detectorRef.current = {
      lastPeakTimeMs: 0,
      wasAboveThreshold: false,
      totalCount: 0,
    };
    setThrowCount(0);
    setMotionLevel(0);
    setSavedNotice('');
  }

  function handleSimulateThrowBurst(amount: number) {
    const nextTotal = detectorRef.current.totalCount + amount;
    detectorRef.current = {
      ...detectorRef.current,
      totalCount: nextTotal,
    };
    setThrowCount(nextTotal);
    setMotionLevel(0.45);
    playClickBeep();
    window.setTimeout(() => setMotionLevel(0.05), 180);
  }

  function handleSaveRecord() {
    if (throwCount <= 0) return;
    onSaveThrowsToRecord({
      trickId: selectedTrick.id,
      trickName: selectedTrick.name,
      balls: selectedTrick.balls,
      throws: throwCount,
    });
    setSavedNotice(`Saved ${throwCount} throws to Personal Records!`);
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Camera Viewport & Counter */}
      <section className="lg:col-span-7 candy-card rounded-3xl overflow-hidden">
        <div className="h-2 w-full candy-cane-strip" aria-hidden="true" />
        <div className="p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
                <PeppermintLollipopIcon className="w-6 h-7 shrink-0" />
                <span>Camera Throw Counter</span>
              </h1>
              <p className="text-xs text-slate-600 mt-0.5">
                Point your camera toward you while juggling to count every throw rising through the target zone.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSoundEnabled((s) => !s)}
              aria-label={soundEnabled ? 'Mute counter beep' : 'Enable counter beep'}
              className="min-h-[44px] min-w-[44px] rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 flex items-center justify-center"
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4 text-red-600" aria-hidden="true" />
              ) : (
                <VolumeX className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>

          {/* Camera Stage */}
          <div className="relative rounded-2xl overflow-hidden bg-slate-900 aspect-[4/3] w-full flex items-center justify-center">
            <video ref={videoRef} muted playsInline className="hidden" />
            <canvas
              ref={overlayCanvasRef}
              data-testid="throw-counter-canvas"
              className={`w-full h-full object-cover ${cameraRunning ? 'block' : 'hidden'}`}
            />

            {!cameraRunning && (
              <div className="p-6 text-center text-white space-y-4 max-w-sm">
                <div className="w-14 h-14 rounded-2xl bg-red-600/20 border border-red-500/40 flex items-center justify-center mx-auto">
                  <Camera className="w-7 h-7 text-red-400" aria-hidden="true" />
                </div>
                <div className="space-y-1">
                  <div className="text-base font-bold">Camera Ready</div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {cameraError ||
                      'Tap "Start Camera" to open the front camera and count throws automatically.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void startCamera()}
                  className="min-h-[48px] px-6 py-3 rounded-xl bg-red-600 text-white font-bold text-sm hover:bg-red-700 transition-colors inline-flex items-center gap-2"
                >
                  <Camera className="w-4 h-4" aria-hidden="true" />
                  <span>Start Camera</span>
                </button>
              </div>
            )}

            {/* Live Throw Counter Overlay */}
            <div className="absolute top-3 left-3 peppermint-surface border-2 border-red-400 rounded-2xl px-4 py-2 text-center shadow-sm">
              <div className="text-[11px] font-bold text-red-800">Throws</div>
              <div
                data-testid="live-throw-count"
                className="text-3xl font-extrabold text-red-600 tabular-nums leading-tight"
              >
                {throwCount}
              </div>
            </div>
          </div>

          {/* Motion Activity Meter */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-700 font-medium">Throw Zone Motion Activity</span>
              <span className="font-mono text-red-700 tabular-nums font-bold">
                {Math.round(motionLevel * 100)}%
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-red-100 overflow-hidden border border-red-200/80">
              <div
                className="h-full candy-cane-strip transition-all duration-100"
                style={{ width: `${Math.min(100, Math.round(motionLevel * 100))}%` }}
              />
            </div>
          </div>

          {/* Action Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            {cameraRunning && (
              <>
                <button
                  type="button"
                  onClick={() => setCountingActive((c) => !c)}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-bold hover:bg-red-700"
                >
                  {countingActive ? 'Pause Counting' : 'Resume Counting'}
                </button>
                <button
                  type="button"
                  onClick={stopCamera}
                  className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 flex items-center gap-1.5"
                >
                  <CameraOff className="w-4 h-4" aria-hidden="true" />
                  <span>Stop Camera</span>
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => handleSimulateThrowBurst(1)}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-red-200 bg-red-50/70 text-red-800 text-xs font-bold hover:bg-red-100"
            >
              +1 Throw (Manual/Test)
            </button>
            <button
              type="button"
              onClick={() => handleSimulateThrowBurst(10)}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-red-200 bg-red-50/70 text-red-800 text-xs font-bold hover:bg-red-100"
            >
              +10 Throws
            </button>
            <button
              type="button"
              onClick={handleResetCounter}
              aria-label="Reset throw counter"
              className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-50 flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </section>

      {/* Session Settings & Save to PR */}
      <section className="lg:col-span-5 candy-card rounded-3xl overflow-hidden">
        <div className="h-2 w-full candy-cane-strip" aria-hidden="true" />
        <div className="p-5 sm:p-6 space-y-5">
          <div className="space-y-2">
            <label
              htmlFor="counter-trick-select"
              className="flex items-center gap-1.5 text-sm font-bold text-slate-900"
            >
              <CandyCaneIcon className="w-4 h-5 shrink-0" />
              <span>Current Trick</span>
            </label>
            <select
              id="counter-trick-select"
              value={selectedTrickId}
              onChange={(e) => setSelectedTrickId(e.target.value)}
              className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-600"
            >
              {SKILLS_TREE.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.balls} {s.balls === 1 ? 'ball' : 'balls'})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <span className="block text-sm font-bold text-slate-900">
              Detection Sensitivity
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'low', label: 'Low' },
                  { id: 'medium', label: 'Medium' },
                  { id: 'high', label: 'High' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSensitivity(opt.id)}
                  className={`min-h-[44px] rounded-xl text-xs font-bold border transition-colors ${
                    sensitivity === opt.id
                      ? 'bg-red-600 text-white border-red-600'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-red-300'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 rounded-2xl peppermint-surface space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-red-900 flex items-center gap-1.5">
                <ChristmasOrnamentIcon className="w-4 h-5 shrink-0" />
                <span>Current Score</span>
              </span>
              <span className="text-2xl font-extrabold text-red-700 tabular-nums">
                {throwCount} throws
              </span>
            </div>
            <button
              type="button"
              disabled={throwCount <= 0}
              onClick={handleSaveRecord}
              className="w-full min-h-[48px] rounded-xl bg-red-600 text-white font-bold text-sm hover:bg-red-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <Save className="w-4 h-4" aria-hidden="true" />
              <span>Save to Personal Records</span>
            </button>
            {savedNotice && (
              <div className="flex items-center gap-1.5 text-xs font-bold text-red-800">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{savedNotice}</span>
              </div>
            )}
          </div>

          <div className="text-xs text-slate-600 leading-relaxed space-y-1 border-t border-red-200/70 pt-4">
            <div className="font-bold text-slate-800">Tips for accurate counting:</div>
            <p>1. Stand in front of a calm, well-lit background.</p>
            <p>2. Frame the upper dashed zone so throw peaks pass cleanly inside it.</p>
            <p>3. Tap &quot;Save to Personal Records&quot; when finished to update your PR and streak.</p>
          </div>
        </div>
      </section>
    </div>
  );
}

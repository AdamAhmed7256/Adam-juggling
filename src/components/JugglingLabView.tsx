import { useMemo, useState } from 'react';
import {
  Check,
  Eye,
  EyeOff,
  Pause,
  Play,
  RotateCcw,
  User,
} from 'lucide-react';
import {
  BALL_SKINS,
  LAB_PRESETS,
  type BallSkinId,
  type PatternStyle,
} from '../data/jugglingData';
import { parseSiteswap } from '../utils/jugglingEngine';
import { JugglingCanvas } from './JugglingCanvas';
import {
  CandyCaneIcon,
  ChristmasOrnamentIcon,
  PeppermintLollipopIcon,
} from './ChristmasDecor';

interface JugglingLabViewProps {
  selectedBallSkin: BallSkinId;
  initialPreset?: {
    siteswap: string;
    style: PatternStyle;
    name: string;
  } | null;
  onSelectBallSkin: (skin: BallSkinId) => void;
  onPracticeSessionLogged: () => void;
}

export function JugglingLabView({
  selectedBallSkin,
  initialPreset,
  onSelectBallSkin,
  onPracticeSessionLogged,
}: JugglingLabViewProps) {
  const [siteswap, setSiteswap] = useState(initialPreset?.siteswap || '3');
  const [style, setStyle] = useState<PatternStyle>(initialPreset?.style || 'cascade');
  const [speed, setSpeed] = useState(1.4);
  const [heightScale, setHeightScale] = useState(1.0);
  const [playing, setPlaying] = useState(true);
  const [showTrails, setShowTrails] = useState(true);
  const [stickManMode, setStickManMode] = useState(true);
  const [manualStepSec, setManualStepSec] = useState<number | undefined>(undefined);
  const [loggedFeedback, setLoggedFeedback] = useState(false);

  const validation = useMemo(() => parseSiteswap(siteswap), [siteswap]);

  function selectBallCount(count: number) {
    setSiteswap(String(count));
    setStyle(count % 2 === 0 ? 'fountain' : 'cascade');
    setManualStepSec(undefined);
  }

  function applyPreset(presetId: string) {
    const preset = LAB_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setSiteswap(preset.siteswap);
    setStyle(preset.style);
    setManualStepSec(undefined);
  }

  function handleStepForward() {
    setPlaying(false);
    setManualStepSec((prev) => Number(((prev ?? 0) + 0.08).toFixed(2)));
  }

  function handleReset() {
    setManualStepSec(undefined);
    setPlaying(true);
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Interactive Stage Canvas */}
        <section className="lg:col-span-7 candy-card rounded-3xl overflow-hidden">
          <div className="h-2 w-full candy-cane-strip" aria-hidden="true" />
          <div className="p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
                  <PeppermintLollipopIcon className="w-6 h-7 shrink-0" />
                  <span>Juggling Lab Simulator</span>
                </h1>
                <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
                  {validation.valid
                    ? `Balls: ${validation.balls} · Siteswap: ${siteswap} · Speed: ${speed.toFixed(1)}x`
                    : validation.reason}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setManualStepSec(undefined);
                    setPlaying((p) => !p);
                  }}
                  aria-label={playing ? 'Pause simulation' : 'Play simulation'}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-bold hover:bg-red-700 transition-colors flex items-center gap-1.5"
                >
                  {playing ? (
                    <>
                      <Pause className="w-4 h-4" aria-hidden="true" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4" aria-hidden="true" />
                      <span>Play</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleStepForward}
                  className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50"
                >
                  Step
                </button>
                <button
                  type="button"
                  onClick={() => setStickManMode((s) => !s)}
                  aria-label="Toggle Stick Man view"
                  className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1 transition-colors ${
                    stickManMode
                      ? 'border-red-300 bg-red-50 text-red-800'
                      : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <User className="w-4 h-4" aria-hidden="true" />
                  <span>Stick Man</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowTrails((t) => !t)}
                  aria-label={showTrails ? 'Hide ball trails' : 'Show ball trails'}
                  className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 flex items-center gap-1"
                >
                  {showTrails ? (
                    <Eye className="w-4 h-4 text-red-600" aria-hidden="true" />
                  ) : (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>Trails</span>
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  aria-label="Reset simulation"
                  className="min-h-[44px] min-w-[44px] rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 flex items-center justify-center"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <JugglingCanvas
              siteswap={validation.valid ? siteswap : '3'}
              style={style}
              speed={speed}
              heightScale={heightScale}
              ballSkin={selectedBallSkin}
              playing={playing}
              showTrails={showTrails}
              stickManMode={stickManMode}
              stepElapsedSec={manualStepSec}
              heightClass="h-[310px] sm:h-[380px]"
            />

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <span className="text-xs text-slate-500">
                Slow down to 0.4x to study exact catch, scoop, and release timing.
              </span>
              <button
                type="button"
                onClick={() => {
                  onPracticeSessionLogged();
                  setLoggedFeedback(true);
                  window.setTimeout(() => setLoggedFeedback(false), 2500);
                }}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-red-200 bg-red-50/70 text-red-800 text-xs font-bold hover:bg-red-100 transition-colors whitespace-nowrap shrink-0"
              >
                {loggedFeedback ? 'Daily Session Logged' : 'Log Lab Practice'}
              </button>
            </div>
          </div>
        </section>

        {/* Controls Deck */}
        <section className="lg:col-span-5 candy-card rounded-3xl overflow-hidden">
          <div className="h-2 w-full candy-cane-strip" aria-hidden="true" />
          <div className="p-5 sm:p-6 space-y-5">
            {/* Ball Count 1..7 */}
            <div className="space-y-2">
              <label className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                <CandyCaneIcon className="w-4 h-5 shrink-0" />
                <span>Ball Count</span>
              </label>
              <div className="grid grid-cols-7 gap-1.5">
                {[1, 2, 3, 4, 5, 6, 7].map((count) => {
                  const active = validation.valid && validation.balls === count && siteswap === String(count);
                  return (
                    <button
                      key={count}
                      type="button"
                      onClick={() => selectBallCount(count)}
                      className={`min-h-[44px] rounded-xl text-sm font-bold tabular-nums border transition-colors ${
                        active
                          ? 'bg-red-600 text-white border-red-600'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-red-300'
                      }`}
                    >
                      {count}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Preset Tricks Selector */}
            <div className="space-y-2">
              <label
                htmlFor="lab-preset-select"
                className="block text-sm font-bold text-slate-900"
              >
                Choose Juggling Pattern
              </label>
              <select
                id="lab-preset-select"
                onChange={(e) => applyPreset(e.target.value)}
                defaultValue=""
                className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-600"
              >
                <option value="" disabled>
                  Select from all preset patterns...
                </option>
                {LAB_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.balls} {p.balls === 1 ? 'ball' : 'balls'})
                  </option>
                ))}
              </select>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {LAB_PRESETS.slice(0, 6).map((p) => {
                  const active = siteswap === p.siteswap && style === p.style;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => applyPreset(p.id)}
                      className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                        active
                          ? 'bg-red-600 text-white border-red-600'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-red-300'
                      }`}
                    >
                      {p.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom Siteswap Input */}
            <div className="space-y-1.5">
              <label
                htmlFor="custom-siteswap-input"
                className="block text-sm font-bold text-slate-900"
              >
                Custom Siteswap
              </label>
              <input
                id="custom-siteswap-input"
                type="text"
                value={siteswap}
                onChange={(e) => setSiteswap(e.target.value)}
                placeholder="e.g. 3, 441, 531, 53, 4440, 5"
                className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-200 font-mono text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-600"
              />
              {!validation.valid && (
                <p className="text-xs text-red-600 font-medium">{validation.reason}</p>
              )}
            </div>

            {/* Speed Slider */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <label htmlFor="lab-speed-slider" className="font-bold text-slate-900">
                  Speed
                </label>
                <span className="font-mono text-xs font-bold text-red-700 tabular-nums">
                  {speed.toFixed(1)}x
                </span>
              </div>
              <input
                id="lab-speed-slider"
                type="range"
                min={0.4}
                max={1.8}
                step={0.1}
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                className="w-full h-2 rounded-lg cursor-pointer emerald-slider"
              />
              <div className="flex justify-between text-[11px] text-slate-400">
                <span>Slow 0.4x</span>
                <span>Normal 1.0x</span>
                <span>Fast 1.8x</span>
              </div>
            </div>

            {/* Throw Height Slider */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <label htmlFor="lab-height-slider" className="font-bold text-slate-900">
                  Throw Height
                </label>
                <span className="font-mono text-xs font-bold text-red-700 tabular-nums">
                  {Math.round(heightScale * 100)}%
                </span>
              </div>
              <input
                id="lab-height-slider"
                type="range"
                min={0.7}
                max={1.3}
                step={0.05}
                value={heightScale}
                onChange={(e) => setHeightScale(Number(e.target.value))}
                className="w-full h-2 rounded-lg cursor-pointer emerald-slider"
              />
            </div>
          </div>
        </section>
      </div>

      {/* Ball Skins Selector */}
      <section className="candy-card rounded-3xl overflow-hidden">
        <div className="h-2 w-full candy-cane-strip" aria-hidden="true" />
        <div className="p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <ChristmasOrnamentIcon className="w-5 h-6 shrink-0" />
                <span>Select Ball Style</span>
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Switch between Christmas Candy, Fly Juggler Pro, Tennis Balls, LED Glow, and more.
              </p>
            </div>
            <PeppermintLollipopIcon className="w-7 h-8 shrink-0 hidden sm:block" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {BALL_SKINS.map((skin) => {
              const active = selectedBallSkin === skin.id;
              return (
                <button
                  key={skin.id}
                  type="button"
                  onClick={() => onSelectBallSkin(skin.id)}
                  className={`text-left p-4 rounded-2xl border-2 transition-all flex items-center gap-3.5 min-h-[76px] ${
                    active
                      ? 'border-red-600 peppermint-surface shadow-xs'
                      : 'border-red-200/70 bg-white/90 hover:border-red-400'
                  }`}
                >
                  {skin.previewImage ? (
                    <img
                      src={skin.previewImage}
                      alt={skin.name}
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 rounded-full object-cover border border-red-950/10 shrink-0"
                    />
                  ) : (
                    <div
                      className="w-12 h-12 rounded-full border border-red-950/10 shrink-0 flex items-center justify-center"
                      style={{
                        background: `linear-gradient(135deg, ${skin.primaryColor}, ${skin.secondaryColor})`,
                      }}
                      aria-hidden="true"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-bold text-slate-900 truncate">
                      {skin.name}
                    </div>
                    <div className="text-xs text-slate-500 line-clamp-1 mt-0.5">
                      {skin.subtitle}
                    </div>
                  </div>
                  {active && (
                    <span className="w-6 h-6 rounded-full bg-red-600 text-white flex items-center justify-center shrink-0">
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}

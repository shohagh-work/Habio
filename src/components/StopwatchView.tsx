import React, { useState } from 'react';
import {
  Clock,
  Play,
  Pause,
  RotateCcw,
  Flag,
  Save,
  Trash2,
  ChevronDown,
  ChevronUp,
  Award,
  History,
  Check,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { StopwatchLap, StopwatchSession } from '../types';
import { cn } from '../lib/utils';

interface StopwatchViewProps {
  elapsedMs: number;
  isRunning: boolean;
  laps: StopwatchLap[];
  label: string;
  sessions: StopwatchSession[];
  onLabelChange: (label: string) => void;
  onStartPause: () => void;
  onReset: () => void;
  onLap: () => void;
  onSaveSession: () => Promise<void> | void;
  onDeleteSession: (id: string) => void;
}

export function formatStopwatchParts(ms: number) {
  const safeMs = Math.max(0, Math.floor(ms));
  const hours = Math.floor(safeMs / 3600000);
  const minutes = Math.floor((safeMs % 3600000) / 60000);
  const seconds = Math.floor((safeMs % 60000) / 1000);
  const centiseconds = Math.floor((safeMs % 1000) / 10);

  return {
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
    centiseconds: String(centiseconds).padStart(2, '0'),
    hasHours: hours > 0,
  };
}

export function formatStopwatchCompact(ms: number): string {
  const { hours, minutes, seconds, centiseconds, hasHours } = formatStopwatchParts(ms);
  return hasHours
    ? `${hours}:${minutes}:${seconds}.${centiseconds}`
    : `${minutes}:${seconds}.${centiseconds}`;
}

function formatTotalDuration(ms: number): string {
  const totalSec = Math.floor(Math.max(0, ms) / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

function formatRecordedDate(iso: string): string {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function StopwatchView({
  elapsedMs,
  isRunning,
  laps,
  label,
  sessions,
  onLabelChange,
  onStartPause,
  onReset,
  onLap,
  onSaveSession,
  onDeleteSession,
}: StopwatchViewProps) {
  const [expandedSessionId, setExpandedSessionId] = useState<string | null>(null);
  const [justSaved, setJustSaved] = useState(false);

  const parts = formatStopwatchParts(elapsedMs);
  const secondsProgress = ((elapsedMs % 60000) / 60000) * 100;
  const circleRadius = 112;
  const circleCircumference = 2 * Math.PI * circleRadius;

  // Identify fastest & slowest laps when >= 2 laps exist
  const fastestLapNumber =
    laps.length >= 2
      ? laps.reduce((min, l) => (l.splitMs < min.splitMs ? l : min), laps[0]).lapNumber
      : null;
  const slowestLapNumber =
    laps.length >= 2
      ? laps.reduce((max, l) => (l.splitMs > max.splitMs ? l : max), laps[0]).lapNumber
      : null;

  const totalTrackedMs = sessions.reduce((acc, s) => acc + (s.elapsedMs || 0), 0);
  const longestMs = sessions.reduce((max, s) => Math.max(max, s.elapsedMs || 0), 0);

  const handleSaveClick = async () => {
    if (elapsedMs <= 0) return;
    await onSaveSession();
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 1800);
  };

  return (
    <div className="flex flex-col gap-8 lg:gap-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-3">
            <Clock className="text-primary w-5 h-5 lg:w-6 lg:h-6" />
            <h3 className="text-xl lg:text-2xl font-headline font-light text-on-surface">
              Stopwatch
            </h3>
          </div>
          <p className="text-xs lg:text-sm text-on-surface-variant">
            Measure elapsed time with split laps and save your sessions.
          </p>
        </div>

        {/* Quick stats summary */}
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="flex-1 sm:flex-initial px-4 py-2.5 rounded-2xl bg-surface-container-low border border-outline-variant/15 flex flex-col">
            <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
              Saved
            </span>
            <span className="text-sm font-semibold text-on-surface tabular-nums">
              {sessions.length} {sessions.length === 1 ? 'run' : 'runs'}
            </span>
          </div>
          <div className="flex-1 sm:flex-initial px-4 py-2.5 rounded-2xl bg-surface-container-low border border-outline-variant/15 flex flex-col">
            <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
              Total Time
            </span>
            <span className="text-sm font-semibold text-on-surface tabular-nums">
              {formatTotalDuration(totalTrackedMs)}
            </span>
          </div>
        </div>
      </div>

      {/* Main Stopwatch + Live Laps Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Live Stopwatch Dial Card */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-7 rounded-[2.5rem] border border-outline-variant/15 bg-surface-container-low/60 p-6 sm:p-10 flex flex-col items-center gap-8 relative overflow-hidden"
        >
          {/* Optional Session Label */}
          <div className="w-full max-w-sm">
            <input
              type="text"
              maxLength={100}
              value={label}
              onChange={(e) => onLabelChange(e.target.value)}
              placeholder="Label this session (e.g., Morning Run)..."
              className="w-full text-center bg-surface-container-high/50 border border-outline-variant/15 rounded-2xl px-4 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant/45 focus:ring-2 focus:ring-primary/20 outline-none transition-all"
            />
          </div>

          {/* Circular 60-Second Sweep Dial */}
          <div className="relative flex items-center justify-center">
            <svg className="w-64 h-64 sm:w-72 sm:h-72 -rotate-90" viewBox="0 0 256 256">
              <circle
                cx="128"
                cy="128"
                r={circleRadius}
                fill="none"
                stroke="currentColor"
                strokeWidth="5"
                className="text-surface-container-high"
              />
              <circle
                cx="128"
                cy="128"
                r={circleRadius}
                fill="none"
                stroke="currentColor"
                strokeWidth="5"
                strokeDasharray={circleCircumference}
                strokeDashoffset={
                  circleCircumference - (circleCircumference * secondsProgress) / 100
                }
                strokeLinecap="round"
                className={cn(
                  'transition-colors',
                  isRunning ? 'text-primary' : 'text-primary/50'
                )}
              />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 select-none">
              <div className="flex items-baseline font-mono tabular-nums tracking-tight text-on-surface">
                {parts.hasHours && (
                  <span className="text-3xl sm:text-4xl font-medium">
                    {parts.hours}:
                  </span>
                )}
                <span className="text-4xl sm:text-5xl font-medium">
                  {parts.minutes}:{parts.seconds}
                </span>
                <span className="text-xl sm:text-2xl font-medium text-primary ml-0.5">
                  .{parts.centiseconds}
                </span>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant/70 mt-1">
                {isRunning
                  ? laps.length > 0
                    ? `Running · Lap ${laps.length + 1}`
                    : 'Running'
                  : elapsedMs > 0
                  ? 'Paused'
                  : 'Ready'}
              </span>
            </div>
          </div>

          {/* Controls */}
          <div className="flex flex-wrap items-center justify-center gap-3 w-full">
            <button
              onClick={onReset}
              disabled={elapsedMs === 0 && laps.length === 0}
              className="flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-surface-container-high text-on-surface-variant hover:text-on-surface disabled:opacity-40 disabled:pointer-events-none transition-all text-xs font-bold uppercase tracking-widest"
              title="Reset Stopwatch"
            >
              <RotateCcw size={16} />
              <span>Reset</span>
            </button>

            <button
              onClick={onStartPause}
              className={cn(
                'flex items-center justify-center gap-2.5 px-8 py-4 rounded-2xl font-bold text-sm uppercase tracking-widest shadow-lg transition-all min-w-[144px]',
                isRunning
                  ? 'bg-secondary text-on-secondary shadow-secondary/20 hover:opacity-90'
                  : 'bg-primary text-on-primary shadow-primary/20 hover:opacity-90'
              )}
            >
              {isRunning ? <Pause size={18} /> : <Play size={18} />}
              <span>{isRunning ? 'Pause' : elapsedMs > 0 ? 'Resume' : 'Start'}</span>
            </button>

            <button
              onClick={onLap}
              disabled={!isRunning || laps.length >= 100}
              className="flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-surface-container-high text-on-surface-variant hover:text-primary hover:bg-primary/10 disabled:opacity-40 disabled:pointer-events-none transition-all text-xs font-bold uppercase tracking-widest"
              title="Record Lap"
            >
              <Flag size={16} />
              <span>Lap</span>
            </button>
          </div>

          {/* Save Session Button */}
          <AnimatePresence>
            {elapsedMs > 0 && !isRunning && (
              <motion.button
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                onClick={handleSaveClick}
                className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-primary/15 text-primary hover:bg-primary/25 font-bold text-xs uppercase tracking-widest transition-all"
              >
                {justSaved ? <Check size={16} /> : <Save size={16} />}
                <span>{justSaved ? 'Saved to History' : 'Save Session'}</span>
              </motion.button>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Live Laps Panel */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="lg:col-span-5 rounded-[2.5rem] border border-outline-variant/15 bg-surface-container-low/60 p-6 flex flex-col gap-4 min-h-[340px] lg:min-h-[456px]"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-on-surface-variant">
              <Flag size={16} className="text-primary" />
              <span className="text-xs font-bold uppercase tracking-widest">
                Laps ({laps.length})
              </span>
            </div>
            {laps.length >= 2 && (
              <span className="text-[10px] font-bold uppercase tracking-widest text-primary">
                Fastest highlighted
              </span>
            )}
          </div>

          {laps.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center gap-3 py-10 text-on-surface-variant/60">
              <div className="w-12 h-12 rounded-2xl bg-surface-container-high/60 flex items-center justify-center">
                <Flag size={20} />
              </div>
              <div className="flex flex-col gap-1 max-w-[220px]">
                <span className="text-sm font-medium text-on-surface-variant">
                  No laps recorded yet
                </span>
                <span className="text-xs">
                  Start the stopwatch and tap Lap to capture split intervals.
                </span>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-2 max-h-[360px] overflow-y-auto pr-1">
              <div className="grid grid-cols-3 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant/60 px-3 pb-1">
                <span>Lap</span>
                <span className="text-center">Split</span>
                <span className="text-right">Total</span>
              </div>
              {[...laps].reverse().map((lap) => {
                const isFastest = lap.lapNumber === fastestLapNumber;
                const isSlowest = lap.lapNumber === slowestLapNumber;
                return (
                  <div
                    key={lap.lapNumber}
                    className={cn(
                      'grid grid-cols-3 items-center px-3.5 py-2.5 rounded-2xl text-sm font-mono tabular-nums border transition-all',
                      isFastest
                        ? 'bg-primary/10 border-primary/25 text-primary'
                        : isSlowest
                        ? 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                        : 'bg-surface-container-high/40 border-outline-variant/10 text-on-surface'
                    )}
                  >
                    <span className="font-sans text-xs font-bold flex items-center gap-1.5">
                      #{String(lap.lapNumber).padStart(2, '0')}
                      {isFastest && <Award size={12} />}
                    </span>
                    <span className="text-center text-xs sm:text-sm">
                      +{formatStopwatchCompact(lap.splitMs)}
                    </span>
                    <span className="text-right text-xs sm:text-sm opacity-80">
                      {formatStopwatchCompact(lap.totalMs)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </motion.div>
      </div>

      {/* Saved Sessions History */}
      <div className="flex flex-col gap-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-on-surface-variant">
            <History size={16} className="text-primary" />
            <span className="text-xs font-bold uppercase tracking-widest">
              Saved Sessions
            </span>
          </div>
          {longestMs > 0 && (
            <span className="text-xs text-on-surface-variant tabular-nums">
              Longest: <strong className="text-on-surface">{formatStopwatchCompact(longestMs)}</strong>
            </span>
          )}
        </div>

        {sessions.length === 0 ? (
          <div className="rounded-[2rem] border border-dashed border-outline-variant/25 bg-surface-container-low/20 p-8 text-center flex flex-col items-center gap-2 text-on-surface-variant">
            <Clock size={24} className="opacity-50" />
            <p className="text-sm">
              Pause a stopwatch run and click <strong className="text-on-surface">Save Session</strong> to keep a history of your times.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sessions.map((session) => {
              const isExpanded = expandedSessionId === session.id;
              const lapCount = session.laps?.length || 0;

              return (
                <motion.div
                  key={session.id}
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="p-5 rounded-[2rem] border border-outline-variant/15 bg-surface-container-low/50 hover:bg-surface-container-low transition-all flex flex-col gap-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex flex-col gap-1 min-w-0">
                      <h4 className="text-base font-medium text-on-surface truncate">
                        {session.title}
                      </h4>
                      <span className="text-xs text-on-surface-variant">
                        {formatRecordedDate(session.recordedAt)}
                      </span>
                    </div>
                    <button
                      onClick={() => onDeleteSession(session.id)}
                      className="p-2 rounded-full bg-surface-container-high text-on-surface-variant hover:text-rose-500 hover:bg-rose-500/10 transition-all shrink-0"
                      title="Delete Session"
                      aria-label={`Delete ${session.title}`}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>

                  <div className="flex items-end justify-between gap-2">
                    <span className="text-2xl font-mono font-medium text-primary tabular-nums">
                      {formatStopwatchCompact(session.elapsedMs)}
                    </span>
                    {lapCount > 0 && (
                      <button
                        onClick={() =>
                          setExpandedSessionId(isExpanded ? null : session.id)
                        }
                        className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-on-surface-variant hover:text-primary transition-colors"
                      >
                        <span>
                          {lapCount} {lapCount === 1 ? 'lap' : 'laps'}
                        </span>
                        {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                      </button>
                    )}
                  </div>

                  {isExpanded && lapCount > 0 && (
                    <div className="pt-2 border-t border-outline-variant/15 flex flex-col gap-1.5 max-h-40 overflow-y-auto">
                      {session.laps.map((lap) => (
                        <div
                          key={lap.lapNumber}
                          className="flex items-center justify-between text-xs font-mono tabular-nums text-on-surface-variant px-1"
                        >
                          <span>Lap {lap.lapNumber}</span>
                          <span>+{formatStopwatchCompact(lap.splitMs)}</span>
                          <span className="text-on-surface">
                            {formatStopwatchCompact(lap.totalMs)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

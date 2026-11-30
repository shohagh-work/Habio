import React, { useState, useEffect, useMemo } from 'react';
import {
  Plus,
  Hourglass,
  Pin,
  Pencil,
  Trash2,
  Calendar,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { motion } from 'motion/react';
import { Countdown } from '../types';
import { cn } from '../lib/utils';

interface CountdownViewProps {
  countdowns: Countdown[];
  onAdd: () => void;
  onEdit: (countdown: Countdown) => void;
  onDelete: (id: string) => void;
  onTogglePin: (countdown: Countdown) => void;
}

interface TimeBreakdown {
  isComplete: boolean;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  progress: number;
}

function getTimeBreakdown(targetIso: string, startIso: string | undefined, nowMs: number): TimeBreakdown {
  const targetMs = new Date(targetIso).getTime();
  const diff = targetMs - nowMs;

  if (isNaN(targetMs) || diff <= 0) {
    return {
      isComplete: true,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      progress: 100,
    };
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  let progress = 0;
  if (startIso) {
    const startMs = new Date(startIso).getTime();
    if (!isNaN(startMs) && targetMs > startMs) {
      progress = Math.min(100, Math.max(0, ((nowMs - startMs) / (targetMs - startMs)) * 100));
    }
  }

  return {
    isComplete: false,
    days,
    hours,
    minutes,
    seconds,
    progress,
  };
}

function formatTargetLabel(iso: string): string {
  const date = new Date(iso);
  if (isNaN(date.getTime())) return '';
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function CountdownView({
  countdowns,
  onAdd,
  onEdit,
  onDelete,
  onTogglePin,
}: CountdownViewProps) {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'completed'>('all');

  useEffect(() => {
    const interval = setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const enriched = useMemo(() => {
    return countdowns
      .map((item) => ({
        item,
        time: getTimeBreakdown(item.targetDate, item.startDate, nowMs),
      }))
      .sort((a, b) => {
        if (a.item.isPinned && !b.item.isPinned) return -1;
        if (!a.item.isPinned && b.item.isPinned) return 1;
        if (!a.time.isComplete && b.time.isComplete) return -1;
        if (a.time.isComplete && !b.time.isComplete) return 1;
        return new Date(a.item.targetDate).getTime() - new Date(b.item.targetDate).getTime();
      });
  }, [countdowns, nowMs]);

  const upcomingCount = enriched.filter((e) => !e.time.isComplete).length;
  const completedCount = enriched.filter((e) => e.time.isComplete).length;

  const filtered = enriched.filter((e) => {
    if (filter === 'upcoming') return !e.time.isComplete;
    if (filter === 'completed') return e.time.isComplete;
    return true;
  });

  const spotlight = enriched.find((e) => !e.time.isComplete);

  return (
    <div className="flex flex-col gap-8 lg:gap-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-3">
            <Hourglass className="text-primary w-5 h-5 lg:w-6 lg:h-6" />
            <h3 className="text-xl lg:text-2xl font-headline font-light text-on-surface">
              Countdown
            </h3>
          </div>
          <p className="text-xs lg:text-sm text-on-surface-variant">
            Keep upcoming milestones, challenges, and meaningful dates in sight.
          </p>
        </div>
        <button
          onClick={onAdd}
          className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-primary text-on-primary font-bold text-sm shadow-lg shadow-primary/20 hover:opacity-90 transition-all group"
        >
          <Plus size={18} className="group-hover:rotate-90 transition-transform duration-300" />
          <span>New Countdown</span>
        </button>
      </div>

      {/* Next Up Spotlight */}
      {spotlight && filter !== 'completed' && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-[2.5rem] border border-outline-variant/20 bg-surface-container-low/70 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
        >
          <div
            className="absolute -right-16 -top-16 w-56 h-56 rounded-full opacity-15 blur-3xl pointer-events-none"
            style={{ backgroundColor: spotlight.item.color || '#7d8f5f' }}
          />
          <div className="flex flex-col gap-2 z-10 min-w-0">
            <div className="flex items-center gap-2 text-primary">
              <Sparkles size={14} />
              <span className="text-[10px] font-bold uppercase tracking-widest">
                {spotlight.item.isPinned ? 'Pinned Milestone' : 'Next Up'}
              </span>
            </div>
            <h4 className="text-2xl sm:text-3xl font-headline font-light text-on-surface truncate">
              {spotlight.item.title}
            </h4>
            {spotlight.item.note && (
              <p className="text-sm text-on-surface-variant line-clamp-2 max-w-xl">
                {spotlight.item.note}
              </p>
            )}
            <div className="flex items-center gap-2 text-xs text-on-surface-variant/80 mt-1">
              <Calendar size={14} />
              <span>{formatTargetLabel(spotlight.item.targetDate)}</span>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2 sm:gap-3 z-10 shrink-0">
            {[
              { label: 'Days', value: spotlight.time.days },
              { label: 'Hours', value: spotlight.time.hours },
              { label: 'Mins', value: spotlight.time.minutes },
              { label: 'Secs', value: spotlight.time.seconds },
            ].map((unit) => (
              <div
                key={unit.label}
                className="bg-surface-container-high/70 border border-outline-variant/15 rounded-2xl px-3 py-3 sm:px-5 sm:py-4 flex flex-col items-center justify-center min-w-[64px] sm:min-w-[82px]"
              >
                <span className="text-2xl sm:text-3xl font-mono font-medium text-on-surface tabular-nums">
                  {String(unit.value).padStart(2, '0')}
                </span>
                <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mt-1">
                  {unit.label}
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Filter Row */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-2 text-on-surface-variant">
          <Hourglass size={16} className="text-primary" />
          <span className="text-xs font-bold uppercase tracking-widest">All Countdowns</span>
        </div>

        <div className="flex items-center gap-1 bg-surface-container-low p-1 rounded-2xl border border-outline-variant/15">
          {[
            { id: 'all' as const, label: `All (${enriched.length})` },
            { id: 'upcoming' as const, label: `Upcoming (${upcomingCount})` },
            { id: 'completed' as const, label: `Reached (${completedCount})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={cn(
                'px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all',
                filter === tab.id
                  ? 'bg-primary text-on-primary shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Countdown Cards Grid */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        {filtered.map(({ item, time }, index) => {
          const accent = item.color || '#7d8f5f';
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.04 }}
              className={cn(
                'p-6 rounded-[2.5rem] border flex flex-col justify-between gap-5 transition-all relative overflow-hidden bg-surface-container-low/40 hover:bg-surface-container-low',
                time.isComplete
                  ? 'border-primary/30 shadow-lg shadow-primary/10'
                  : 'border-outline-variant/15'
              )}
            >
              {/* Top Row */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <span
                    className="w-3 h-3 rounded-full mt-2 shrink-0"
                    style={{ backgroundColor: accent }}
                  />
                  <div className="flex flex-col gap-1 min-w-0">
                    <h4 className="text-lg font-medium text-on-surface truncate">{item.title}</h4>
                    <div className="flex items-center gap-1.5 text-xs text-on-surface-variant">
                      <Calendar size={12} className="shrink-0" />
                      <span className="truncate">{formatTargetLabel(item.targetDate)}</span>
                    </div>
                  </div>
                </div>
                {item.isPinned && (
                  <Pin size={15} className="text-primary fill-current shrink-0 mt-1" />
                )}
              </div>

              {item.note && (
                <p className="text-xs text-on-surface-variant/80 line-clamp-2 -mt-2">
                  {item.note}
                </p>
              )}

              {/* Live Time Units or Reached State */}
              {time.isComplete ? (
                <div className="py-5 px-4 rounded-2xl bg-primary/10 border border-primary/20 flex flex-col items-center justify-center gap-2 text-center">
                  <CheckCircle2 size={28} className="text-primary" />
                  <span className="text-sm font-bold uppercase tracking-widest text-primary">
                    Milestone Reached
                  </span>
                </div>
              ) : (
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { label: 'Days', value: time.days },
                    { label: 'Hrs', value: time.hours },
                    { label: 'Min', value: time.minutes },
                    { label: 'Sec', value: time.seconds },
                  ].map((unit) => (
                    <div
                      key={unit.label}
                      className="bg-surface-container-high/60 rounded-2xl py-3 px-2 flex flex-col items-center justify-center"
                    >
                      <span className="text-xl font-mono font-medium text-on-surface tabular-nums">
                        {String(unit.value).padStart(2, '0')}
                      </span>
                      <span className="text-[9px] font-bold uppercase tracking-widest text-on-surface-variant mt-0.5">
                        {unit.label}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Progress Bar */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-on-surface-variant/70">
                  <span>Progress</span>
                  <span className="tabular-nums">{Math.round(time.progress)}%</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-surface-container-high overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.max(time.progress, time.isComplete ? 100 : 3)}%`,
                      backgroundColor: accent,
                    }}
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  onClick={() => onEdit(item)}
                  className="p-2.5 rounded-full bg-surface-container-high text-on-surface-variant hover:text-primary hover:bg-primary/10 transition-all"
                  title="Edit"
                  aria-label={`Edit ${item.title}`}
                >
                  <Pencil size={16} />
                </button>
                <button
                  onClick={() => onTogglePin(item)}
                  className={cn(
                    'p-2.5 rounded-full transition-all',
                    item.isPinned
                      ? 'text-primary bg-primary/10'
                      : 'text-on-surface-variant bg-surface-container-high hover:text-primary hover:bg-primary/10'
                  )}
                  title={item.isPinned ? 'Unpin' : 'Pin'}
                  aria-label={item.isPinned ? `Unpin ${item.title}` : `Pin ${item.title}`}
                >
                  <Pin size={16} className={cn(item.isPinned && 'fill-current')} />
                </button>
                <button
                  onClick={() => onDelete(item.id)}
                  className="p-2.5 rounded-full bg-surface-container-high text-on-surface-variant hover:text-rose-500 hover:bg-rose-500/10 transition-all"
                  title="Delete"
                  aria-label={`Delete ${item.title}`}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </motion.div>
          );
        })}

        {/* Create New Card */}
        <motion.button
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: filtered.length * 0.04 }}
          onClick={onAdd}
          className="bg-surface-container-low/20 p-6 rounded-[2.5rem] border border-dashed border-outline-variant/30 flex flex-col items-center justify-center gap-4 text-on-surface-variant hover:text-on-surface hover:border-outline-variant transition-all group min-h-[260px]"
        >
          <div className="w-16 h-16 rounded-full bg-surface-container-high flex items-center justify-center group-hover:scale-110 transition-transform">
            <Plus size={32} className="group-hover:rotate-90 transition-transform duration-300" />
          </div>
          <span className="text-lg font-light italic">Create a new countdown...</span>
        </motion.button>
      </motion.div>
    </div>
  );
}

import React, { useMemo } from 'react';
import { 
  X, 
  Pencil, 
  Archive, 
  Trash2, 
  Timer, 
  Check, 
  Trophy, 
  Activity,
  Calendar,
  Zap,
  TrendingUp,
  Lightbulb,
  ChevronRight,
  Clock,
  Bell
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { Habit } from '../types';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';

interface HabitDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  habit: Habit | null;
  onEdit: (habit: Habit) => void;
  onArchive: (id: string) => void;
  onDelete: (id: string) => void;
  onToggle: (id: string) => void;
  onStartTimer: (habit: Habit) => void;
  logs: any[];
  streak: number;
  progress: number;
}

export function HabitDetailModal({ 
  isOpen, 
  onClose, 
  habit, 
  onEdit, 
  onArchive, 
  onDelete, 
  onToggle, 
  onStartTimer,
  logs,
  streak,
  progress
}: HabitDetailModalProps) {
  if (!habit) return null;

  const habitLogs = useMemo(() => {
    return logs.filter(log => log.habitId === habit.id)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [logs, habit.id]);

  const chartData = useMemo(() => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      const dateStr = d.toISOString().split('T')[0];
      const completed = habitLogs.some(log => log.date === dateStr && log.completed);
      return {
        name: d.toLocaleDateString('en-US', { weekday: 'short' }),
        value: completed ? 100 : 0,
        date: dateStr
      };
    });
    return last7Days;
  }, [habitLogs]);

  const completionPattern = useMemo(() => {
    const days = Array.from({ length: 28 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (27 - i));
      const dateStr = d.toISOString().split('T')[0];
      const completed = habitLogs.some(log => log.date === dateStr && log.completed);
      return { date: dateStr, completed };
    });
    return days;
  }, [habitLogs]);

  const insights = useMemo(() => {
    if (streak >= 7) {
      return {
        title: "Momentum Master",
        text: "You've maintained this habit for over a week! Consistency is rewiring your brain for success.",
        icon: Zap,
        color: "text-amber-500"
      };
    } else if (progress === 100) {
      return {
        title: "Daily Win",
        text: "You've completed your goal for today. Take a moment to appreciate this small victory.",
        icon: Trophy,
        color: "text-primary"
      };
    } else {
      return {
        title: "Starting Small",
        text: "The hardest part is showing up. Focus on just one minute of this habit today.",
        icon: Lightbulb,
        color: "text-secondary"
      };
    }
  }, [streak, progress]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[110]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-2xl bg-surface-container-low border border-outline-variant/20 rounded-[2.5rem] shadow-2xl z-[111] overflow-hidden"
          >
            <div className="flex flex-col h-[85vh] md:h-auto max-h-[90vh]">
              {/* Header */}
              <div className="p-6 lg:p-8 pb-4 flex items-start justify-between">
                <div className="flex items-center gap-4 lg:gap-5">
                  <div className={cn(
                    "w-12 h-12 lg:w-16 lg:h-16 rounded-xl lg:rounded-2xl flex items-center justify-center shadow-lg",
                    habit.color,
                    "text-on-primary"
                  )}>
                    <habit.icon className="w-6 h-6 lg:w-8 lg:h-8" />
                  </div>
                  <div className="flex flex-col">
                    <h2 className="text-xl lg:text-3xl font-headline font-light text-on-surface">{habit.name}</h2>
                    <p className="text-xs lg:text-base text-on-surface-variant flex items-center gap-2">
                      {habit.type === 'ritual' ? 'Good Habit' : 'Bad Habit'}
                      <span className="w-1 h-1 rounded-full bg-on-surface-variant/20" />
                      {streak} day streak
                    </p>
                  </div>
                </div>
                <button 
                  onClick={onClose}
                  className="p-2 rounded-full hover:bg-surface-container-high transition-colors text-on-surface-variant"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 lg:p-8 pt-4 scrollbar-hide">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Stats Cards */}
                  <div className="bg-surface-container-high/30 p-6 rounded-3xl border border-outline-variant/10 flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Current Streak</span>
                      <TrendingUp size={16} className="text-primary" />
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-4xl font-headline font-medium text-on-surface">{streak}</span>
                      <span className="text-sm text-on-surface-variant">Days</span>
                    </div>
                    <div className="h-1.5 w-full bg-surface-container-highest rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min((streak / 30) * 100, 100)}%` }}
                        className="h-full bg-primary"
                      />
                    </div>
                    <p className="text-[10px] text-on-surface-variant font-medium">Goal: 30 Day Milestone</p>
                  </div>

                  <div className="bg-surface-container-high/30 p-6 rounded-3xl border border-outline-variant/10 flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Today's Progress</span>
                      <Activity size={16} className="text-secondary" />
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-4xl font-headline font-medium text-on-surface">{progress}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-surface-container-highest rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        className={cn("h-full", progress === 100 ? "bg-primary" : "bg-secondary")}
                      />
                    </div>
                    <p className="text-[10px] text-on-surface-variant font-medium">
                      {progress === 100 ? 'Goal achieved for today!' : 'Keep going, you can do it!'}
                    </p>
                  </div>

                  {/* Chart Section */}
                  <div className="md:col-span-2 bg-surface-container-high/30 p-6 rounded-3xl border border-outline-variant/10 flex flex-col gap-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold uppercase tracking-widest text-on-surface">Weekly Flow</h3>
                      <div className="flex items-center gap-2 text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">
                        <Calendar size={12} />
                        <span>Last 7 Days</span>
                      </div>
                    </div>
                    <div className="h-48 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData}>
                          <defs>
                            <linearGradient id="colorHabit" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor={habit.type === 'ritual' ? '#a3b18a' : '#bc6c47'} stopOpacity={0.3}/>
                              <stop offset="95%" stopColor={habit.type === 'ritual' ? '#a3b18a' : '#bc6c47'} stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#2d3329" opacity={0.1} />
                          <XAxis 
                            dataKey="name" 
                            axisLine={false} 
                            tickLine={false} 
                            tick={{ fill: '#8b9285', fontSize: 10, fontWeight: 500 }}
                            dy={10}
                          />
                          <YAxis hide domain={[0, 100]} />
                          <Tooltip 
                            contentStyle={{ backgroundColor: '#1a1d17', border: '1px solid #2d3329', borderRadius: '12px', color: '#e5e7eb', fontSize: '10px' }}
                            itemStyle={{ color: habit.type === 'ritual' ? '#a3b18a' : '#bc6c47' }}
                            cursor={{ stroke: '#2d3329', strokeWidth: 1 }}
                          />
                          <Area 
                            type="monotone" 
                            dataKey="value" 
                            stroke={habit.type === 'ritual' ? '#a3b18a' : '#bc6c47'} 
                            strokeWidth={3}
                            fillOpacity={1} 
                            fill="url(#colorHabit)" 
                            animationDuration={1500}
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Pattern Section */}
                  <div className="md:col-span-2 bg-surface-container-high/30 p-6 rounded-3xl border border-outline-variant/10 flex flex-col gap-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold uppercase tracking-widest text-on-surface">Completion Pattern</h3>
                      <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">Last 4 Weeks</span>
                    </div>
                    <div className="grid grid-cols-7 gap-2">
                      {completionPattern.map((day, i) => (
                        <div 
                          key={i}
                          className={cn(
                            "aspect-square rounded-lg flex items-center justify-center transition-all",
                            day.completed 
                              ? "bg-primary text-on-primary shadow-sm" 
                              : "bg-surface-container-highest/50 border border-outline-variant/5"
                          )}
                          title={day.date}
                        >
                          {day.completed && <Check size={12} strokeWidth={4} />}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Insights Section */}
                  <div className="md:col-span-2 bg-primary/5 p-6 rounded-3xl border border-primary/10 flex gap-5 items-start">
                    <div className={cn("w-12 h-12 rounded-2xl bg-surface flex items-center justify-center shrink-0 shadow-sm", insights.color)}>
                      <insights.icon size={24} />
                    </div>
                    <div className="flex flex-col gap-1">
                      <h4 className="text-sm font-bold text-on-surface">{insights.title}</h4>
                      <p className="text-xs text-on-surface-variant leading-relaxed">{insights.text}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="p-6 lg:p-8 pt-4 border-t border-outline-variant/10 bg-surface-container-low/50 flex flex-wrap gap-3">
                <button
                  onClick={() => onToggle(habit.id)}
                  className={cn(
                    "flex-1 min-w-[140px] h-12 px-6 rounded-2xl flex items-center justify-center gap-2 font-bold uppercase tracking-widest text-xs transition-all shadow-lg",
                    progress === 100 
                      ? "bg-surface-container-highest text-on-surface-variant" 
                      : "bg-primary text-on-primary shadow-primary/20 hover:opacity-90"
                  )}
                >
                  <Check size={18} />
                  <span>{progress === 100 ? 'Undo Complete' : 'Mark Complete'}</span>
                </button>

                {habit.timerDuration && progress !== 100 && (
                  <button
                    onClick={() => onStartTimer(habit)}
                    className="h-12 px-6 rounded-2xl bg-secondary text-on-secondary flex items-center justify-center gap-2 font-bold uppercase tracking-widest text-xs shadow-lg shadow-secondary/20 hover:opacity-90 transition-all"
                  >
                    <Timer size={18} />
                    <span>Start Timer</span>
                  </button>
                )}

                <div className="flex gap-2 ml-auto items-center">
                  <button
                    onClick={() => onEdit(habit)}
                    className="w-12 h-12 rounded-2xl bg-surface-container-high flex items-center justify-center text-on-surface-variant hover:text-primary hover:bg-primary/10 transition-all"
                    title="Edit"
                  >
                    <Pencil size={18} className="shrink-0" />
                  </button>
                  <button
                    onClick={() => onArchive(habit.id)}
                    className="w-12 h-12 rounded-2xl bg-surface-container-high flex items-center justify-center text-on-surface-variant hover:text-amber-500 hover:bg-amber-500/10 transition-all"
                    title="Archive"
                  >
                    <Archive size={18} className="shrink-0" />
                  </button>
                  <button
                    onClick={() => onDelete(habit.id)}
                    className="w-12 h-12 rounded-2xl bg-surface-container-high flex items-center justify-center text-on-surface-variant hover:text-rose-500 hover:bg-rose-500/10 transition-all"
                    title="Delete"
                  >
                    <Trash2 size={18} className="shrink-0" />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

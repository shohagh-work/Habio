import React from 'react';
import { Plus, Timer as TimerIcon, Pin, Play, Activity } from 'lucide-react';
import { motion } from 'motion/react';
import { Timer as TimerType, Habit } from '../types';
import { TimerCard } from './TimerCard';
import { cn } from '../lib/utils';

interface TimerViewProps {
  timers: TimerType[];
  habits: Habit[];
  activeSession: any;
  onAdd: () => void;
  onDelete: (id: string) => void;
  onUpdate: (timer: TimerType) => void;
  onEdit: (timer: TimerType) => void;
  onStartFromHabit: (habit: Habit) => void;
  onStartTimer: (timer: TimerType) => void;
  onResetHabitTimer: (habitId: string) => void;
}

export function TimerView({ timers, habits, activeSession, onAdd, onDelete, onUpdate, onEdit, onStartFromHabit, onStartTimer, onResetHabitTimer }: TimerViewProps) {
  const habitPresets = habits.filter(h => h.timerDuration && h.timerDuration > 0 && !h.isArchived);
  
  // Combine timers and habits into a single list of "sessions"
  const allSessions = [
    ...timers.map(t => ({ type: 'timer' as const, id: t.id, title: t.title, duration: t.duration, remaining: t.remaining, isRunning: t.isRunning, isPinned: t.isPinned, data: t })),
    ...habitPresets.map(h => ({ 
      type: 'habit' as const, 
      id: h.id, 
      title: h.name, 
      duration: h.timerDuration!, 
      remaining: h.timerRemaining !== undefined ? h.timerRemaining : h.timerDuration!, 
      isRunning: false, 
      isPinned: false,
      color: h.color,
      icon: h.icon,
      data: h 
    }))
  ].sort((a, b) => {
    // Pin timers to top
    if (a.isPinned && !b.isPinned) return -1;
    if (!a.isPinned && b.isPinned) return 1;
    return 0;
  });

  return (
    <div className="flex flex-col gap-8 lg:gap-12">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-3">
            <TimerIcon className="text-primary w-5 h-5 lg:w-6 lg:h-6" />
            <h3 className="text-xl lg:text-2xl font-headline font-light text-on-surface">Focus Sessions</h3>
          </div>
          <p className="text-xs lg:text-sm text-on-surface-variant">Your rituals and deep work timers, all in one place.</p>
        </div>
        <button 
          onClick={onAdd}
          className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-primary text-on-primary font-bold text-sm shadow-lg shadow-primary/20 hover:opacity-90 transition-all group"
        >
          <Plus size={18} className="group-hover:rotate-90 transition-transform duration-300" />
          <span>New Session</span>
        </button>
      </div>

      <div className="flex flex-col gap-6">
        <div className="flex items-center gap-2 text-on-surface-variant">
          <TimerIcon size={16} className="text-primary" />
          <span className="text-xs font-bold uppercase tracking-widest">All Sessions</span>
        </div>
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {allSessions.map((session, index) => {
            const isActive = (session.type === 'habit' && activeSession?.habitId === session.id) || 
                           (session.type === 'timer' && activeSession?.timerId === session.id);
            
            const displayTimer = isActive ? {
              id: session.id,
              title: session.title,
              duration: session.duration,
              remaining: activeSession.remaining,
              isRunning: activeSession.isActive,
              isPinned: session.isPinned
            } : (session.type === 'timer' ? (session.data as TimerType) : {
              id: session.id,
              title: session.title,
              duration: session.duration,
              remaining: session.remaining,
              isRunning: session.isRunning,
              isPinned: session.isPinned,
              userId: ''
            });

            return (
              <motion.div
                key={`${session.type}-${session.id}`}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
              >
                <TimerCard 
                  timer={displayTimer as TimerType} 
                  onDelete={session.type === 'timer' ? onDelete : () => {}} 
                  onUpdate={session.type === 'timer' ? onUpdate : (updatedTimer) => {
                    if (session.type === 'habit') {
                      onResetHabitTimer(session.id);
                    }
                  }} 
                  onEdit={session.type === 'timer' ? onEdit : () => {}}
                  onStart={() => {
                    if (session.type === 'habit') {
                      onStartFromHabit(session.data as Habit);
                    } else {
                      onStartTimer(session.data as TimerType);
                    }
                  }}
                  isHabit={session.type === 'habit'}
                  habitColor={session.type === 'habit' ? session.color : undefined}
                  habitIcon={session.type === 'habit' ? session.icon : undefined}
                />
              </motion.div>
            );
          })}

          <motion.button 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: allSessions.length * 0.05 }}
            onClick={onAdd}
            className="bg-surface-container-low/20 p-6 rounded-[2.5rem] border border-dashed border-outline-variant/30 flex flex-col items-center justify-center gap-4 text-on-surface-variant hover:text-on-surface hover:border-outline-variant transition-all group min-h-[300px]"
          >
            <div className="w-16 h-16 rounded-full bg-surface-container-high flex items-center justify-center group-hover:scale-110 transition-transform">
              <Plus size={32} className="group-hover:rotate-90 transition-transform duration-300" />
            </div>
            <span className="text-lg font-light italic">Create a new focus session...</span>
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}


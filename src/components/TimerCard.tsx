import React from 'react';
import { Play, Pause, RotateCcw, Pencil, Pin, Trash2, Activity } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';
import { Timer as TimerType } from '../types';

interface TimerCardProps {
  timer: TimerType;
  onDelete: (id: string) => void;
  onUpdate: (timer: TimerType) => void;
  onEdit: (timer: TimerType) => void;
  onStart?: (timer: TimerType) => void;
  isHabit?: boolean;
  habitColor?: string;
  habitIcon?: any;
}

export function TimerCard({ timer, onDelete, onUpdate, onEdit, onStart, isHabit, habitColor, habitIcon }: TimerCardProps) {
  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const progress = timer.duration > 0 ? ((timer.duration - timer.remaining) / timer.duration) * 100 : 0;
  const isComplete = timer.remaining === 0;

  return (
    <motion.div 
      initial={false}
      animate={{
        backgroundColor: isComplete ? 'rgba(163, 177, 138, 0.15)' : 'rgba(255, 255, 255, 0.02)',
        borderColor: isComplete ? 'rgba(163, 177, 138, 0.3)' : 'rgba(255, 255, 255, 0.1)',
        scale: timer.isRunning ? [1, 1.01, 1] : 1,
        boxShadow: timer.isRunning 
          ? '0 0 20px rgba(163, 177, 138, 0.1)' 
          : (isComplete ? '0 0 30px rgba(163, 177, 138, 0.2)' : 'none')
      }}
      transition={{
        scale: {
          duration: 2,
          repeat: Infinity,
          ease: "easeInOut"
        },
        backgroundColor: { duration: 0.5 },
        borderColor: { duration: 0.5 }
      }}
      onClick={() => onStart?.(timer)}
      className={cn(
        "p-6 rounded-[2.5rem] border flex flex-col gap-6 group transition-all relative overflow-hidden cursor-pointer",
        isComplete ? "shadow-lg shadow-primary/10" : "hover:bg-surface-container-low"
      )}
    >
      {isComplete && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent pointer-events-none"
        />
      )}
      <div className="flex items-center justify-between z-10">
        <div className="flex items-center gap-3 truncate">
          {isHabit && (
            <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center shrink-0", habitColor || "bg-primary")}>
              {habitIcon ? React.createElement(habitIcon, { size: 16, className: "text-on-primary" }) : <Activity size={16} className="text-on-primary" />}
            </div>
          )}
          <h4 className="text-lg font-medium text-on-surface truncate">{timer.title}</h4>
        </div>
      </div>

      <div className="relative flex items-center justify-center py-2">
        {/* Progress Circle */}
        <svg className="w-40 h-40 -rotate-90">
          <circle
            cx="80"
            cy="80"
            r="72"
            fill="none"
            stroke="currentColor"
            strokeWidth="6"
            className="text-surface-container-high"
          />
          <motion.circle
            cx="80"
            cy="80"
            r="72"
            fill="none"
            stroke="currentColor"
            strokeWidth="6"
            strokeDasharray={452}
            initial={false}
            animate={{ 
              strokeDashoffset: 452 - (452 * progress) / 100,
              filter: timer.isRunning ? ['drop-shadow(0 0 2px rgba(163, 177, 138, 0.3))', 'drop-shadow(0 0 8px rgba(163, 177, 138, 0.6))', 'drop-shadow(0 0 2px rgba(163, 177, 138, 0.3))'] : 'none'
            }}
            transition={{
              strokeDashoffset: { duration: 0.5 },
              filter: { duration: 2, repeat: Infinity, ease: "easeInOut" }
            }}
            className="text-primary"
            strokeLinecap="round"
          />
        </svg>

        <div className="absolute inset-0 flex items-center justify-center">
          <motion.span 
            animate={timer.isRunning ? { opacity: [1, 0.7, 1] } : { opacity: 1 }}
            transition={{ duration: 1, repeat: Infinity }}
            className={cn(
              "text-3xl font-mono font-medium tracking-tight transition-colors",
              isComplete ? "text-primary" : "text-on-surface"
            )}
          >
            {formatTime(timer.remaining)}
          </motion.span>
        </div>
      </div>

      <div className="flex items-center justify-center gap-2 z-10">
        <button 
          onClick={(e) => { e.stopPropagation(); onStart?.(timer); }}
          className={cn(
            "p-2.5 rounded-full transition-all",
            timer.isRunning 
              ? "bg-primary text-on-primary shadow-lg shadow-primary/20" 
              : "bg-surface-container-high text-on-surface-variant hover:text-primary hover:bg-primary/10"
          )}
          title={timer.isRunning ? "Pause" : "Start"}
        >
          {timer.isRunning ? <Pause size={18} /> : <Play size={18} />}
        </button>

        <button 
          onClick={(e) => { e.stopPropagation(); onUpdate({ ...timer, remaining: timer.duration, isRunning: false }); }}
          className="p-2.5 rounded-full bg-surface-container-high text-on-surface-variant hover:text-primary hover:bg-primary/10 transition-all"
          title="Reset"
        >
          <RotateCcw size={18} />
        </button>

        {!isHabit && (
          <>
            <button 
              onClick={(e) => { e.stopPropagation(); onEdit(timer); }}
              className="p-2.5 rounded-full bg-surface-container-high text-on-surface-variant hover:text-primary hover:bg-primary/10 transition-all"
              title="Edit"
            >
              <Pencil size={18} />
            </button>
            <button 
              onClick={(e) => { e.stopPropagation(); onUpdate({ ...timer, isPinned: !timer.isPinned }); }}
              className={cn(
                "p-2.5 rounded-full transition-all",
                timer.isPinned 
                  ? "text-primary bg-primary/10" 
                  : "text-on-surface-variant bg-surface-container-high hover:text-primary hover:bg-primary/10"
              )}
              title={timer.isPinned ? "Unpin" : "Pin"}
            >
              <Pin size={18} className={cn(timer.isPinned && "fill-current")} />
            </button>
            <button 
              onClick={(e) => { e.stopPropagation(); onDelete(timer.id); }}
              className="p-2.5 rounded-full bg-surface-container-high text-on-surface-variant hover:text-rose-500 hover:bg-rose-500/10 transition-all"
              title="Delete"
            >
              <Trash2 size={18} />
            </button>
          </>
        )}
      </div>
    </motion.div>
  );
}

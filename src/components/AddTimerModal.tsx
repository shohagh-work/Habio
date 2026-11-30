import React, { useState } from 'react';
import { X, Timer as TimerIcon, Plus, Check, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { Timer as TimerType, Habit } from '../types';

interface AddTimerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (timer: Omit<TimerType, 'id'>) => void;
  onUpdate?: (timer: TimerType) => void;
  timerToEdit?: TimerType | null;
  presets: { title: string; duration: number }[];
}

export function AddTimerModal({ isOpen, onClose, onAdd, onUpdate, timerToEdit, presets }: AddTimerModalProps) {
  const [title, setTitle] = useState(timerToEdit?.title || '');
  const [hours, setHours] = useState(timerToEdit ? Math.floor(timerToEdit.duration / 3600) : 0);
  const [minutes, setMinutes] = useState(timerToEdit ? Math.floor((timerToEdit.duration % 3600) / 60) : 30);

  React.useEffect(() => {
    if (timerToEdit) {
      setTitle(timerToEdit.title);
      const h = Math.floor(timerToEdit.duration / 3600);
      const m = Math.floor((timerToEdit.duration % 3600) / 60);
      setHours(h);
      setMinutes(m);
    } else {
      resetForm();
    }
  }, [timerToEdit]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const totalSeconds = hours * 3600 + minutes * 60;
    if (totalSeconds <= 0) return;

    if (timerToEdit && onUpdate) {
      onUpdate({
        ...timerToEdit,
        title,
        duration: totalSeconds,
        remaining: totalSeconds,
        isRunning: false,
      });
    } else {
      const newTimer: Omit<TimerType, 'id'> = {
        title,
        duration: totalSeconds,
        remaining: totalSeconds,
        isRunning: false,
      };
      onAdd(newTimer);
    }
    
    resetForm();
    onClose();
  };

  const resetForm = () => {
    setTitle('');
    setHours(0);
    setMinutes(30);
  };

  const applyPreset = (preset: { title: string; duration: number }) => {
    setTitle(preset.title);
    const h = Math.floor(preset.duration / 3600);
    const m = Math.floor((preset.duration % 3600) / 60);
    setHours(h);
    setMinutes(m);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg bg-surface-container-low border border-outline-variant/20 rounded-[2.5rem] shadow-2xl z-[101] overflow-hidden"
          >
            <div className="p-8 flex flex-col gap-8 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between">
                <div className="flex flex-col gap-1">
                  <h2 className="text-2xl font-headline font-light text-on-surface">
                    {timerToEdit ? 'Edit Focus Session' : 'New Focus Session'}
                  </h2>
                  <p className="text-sm text-on-surface-variant">
                    {timerToEdit ? 'Refine your deep work session.' : 'Define your time for deep work.'}
                  </p>
                </div>
                <button 
                  onClick={onClose}
                  className="p-2 rounded-full hover:bg-surface-container-high transition-colors text-on-surface-variant"
                >
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant ml-1">Title</label>
                  <input 
                    autoFocus
                    type="text" 
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., Deep Work Session"
                    className="bg-surface-container-high/50 border border-outline-variant/20 rounded-2xl px-5 py-3.5 text-on-surface placeholder:text-on-surface-variant/40 focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                    required
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant ml-1">Duration</label>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1">
                      <input
                        type="number"
                        min="0"
                        max="23"
                        value={hours}
                        onChange={(e) => setHours(parseInt(e.target.value) || 0)}
                        className="bg-surface-container-high/50 border border-outline-variant/20 rounded-2xl px-5 py-3.5 text-on-surface text-center focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                      />
                      <span className="text-[10px] text-center text-on-surface-variant/60 uppercase font-black tracking-widest">Hours</span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <input
                        type="number"
                        min="0"
                        max="59"
                        value={minutes}
                        onChange={(e) => setMinutes(parseInt(e.target.value) || 0)}
                        className="bg-surface-container-high/50 border border-outline-variant/20 rounded-2xl px-5 py-3.5 text-on-surface text-center focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                      />
                      <span className="text-[10px] text-center text-on-surface-variant/60 uppercase font-black tracking-widest">Minutes</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant ml-1">Quick Presets</label>
                  <div className="grid grid-cols-2 gap-2">
                    {presets.map((preset) => (
                      <button
                        key={preset.title}
                        type="button"
                        onClick={() => applyPreset(preset)}
                        className="px-4 py-3 rounded-xl bg-surface-container-high/30 border border-outline-variant/10 text-on-surface-variant hover:border-primary/30 hover:text-primary transition-all text-sm text-left flex items-center justify-between group"
                      >
                        <span>{preset.title}</span>
                        <span className="text-[10px] font-bold opacity-60">
                          {Math.floor(preset.duration / 60)}m
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-4 flex gap-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 px-6 py-3.5 rounded-2xl bg-surface-container-high text-on-surface font-bold uppercase tracking-widest text-xs hover:bg-surface-container-highest transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-6 py-3.5 rounded-2xl bg-primary text-on-primary font-bold uppercase tracking-widest text-xs shadow-lg shadow-primary/20 hover:opacity-90 transition-all"
                  >
                    {timerToEdit ? 'Update Timer' : 'Create Timer'}
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}


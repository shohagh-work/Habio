import React, { useState, useEffect } from 'react';
import { X, Calendar, Clock, Hourglass } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { Countdown } from '../types';

interface AddCountdownModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (countdown: Omit<Countdown, 'id'>) => void;
  onUpdate?: (countdown: Countdown) => void;
  countdownToEdit?: Countdown | null;
}

const COLOR_SWATCHES = [
  { name: 'Sage', value: '#7d8f5f' },
  { name: 'Ochre', value: '#a68a56' },
  { name: 'Terracotta', value: '#c47a5b' },
  { name: 'Slate', value: '#6b7f94' },
  { name: 'Plum', value: '#8d6b8a' },
];

function toLocalDateInput(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function toLocalTimeInput(date: Date): string {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

function getDefaultTarget(): { date: string; time: string } {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  d.setHours(9, 0, 0, 0);
  return {
    date: toLocalDateInput(d),
    time: toLocalTimeInput(d),
  };
}

export function AddCountdownModal({
  isOpen,
  onClose,
  onAdd,
  onUpdate,
  countdownToEdit,
}: AddCountdownModalProps) {
  const defaultTarget = getDefaultTarget();
  const [title, setTitle] = useState('');
  const [targetDateStr, setTargetDateStr] = useState(defaultTarget.date);
  const [targetTimeStr, setTargetTimeStr] = useState(defaultTarget.time);
  const [note, setNote] = useState('');
  const [color, setColor] = useState(COLOR_SWATCHES[0].value);
  const [error, setError] = useState('');

  const resetForm = () => {
    const def = getDefaultTarget();
    setTitle('');
    setTargetDateStr(def.date);
    setTargetTimeStr(def.time);
    setNote('');
    setColor(COLOR_SWATCHES[0].value);
    setError('');
  };

  useEffect(() => {
    if (!isOpen) return;
    if (countdownToEdit) {
      setTitle(countdownToEdit.title);
      const parsed = new Date(countdownToEdit.targetDate);
      if (!isNaN(parsed.getTime())) {
        setTargetDateStr(toLocalDateInput(parsed));
        setTargetTimeStr(toLocalTimeInput(parsed));
      }
      setNote(countdownToEdit.note || '');
      setColor(countdownToEdit.color || COLOR_SWATCHES[0].value);
      setError('');
    } else {
      resetForm();
    }
  }, [countdownToEdit, isOpen]);

  const applyPreset = (presetType: '7days' | '30days' | 'endOfMonth' | 'newYear') => {
    const now = new Date();
    let target = new Date();
    let presetTitle = '';

    if (presetType === '7days') {
      target.setDate(now.getDate() + 7);
      target.setHours(9, 0, 0, 0);
      presetTitle = '7-Day Challenge';
    } else if (presetType === '30days') {
      target.setDate(now.getDate() + 30);
      target.setHours(9, 0, 0, 0);
      presetTitle = '30-Day Streak Goal';
    } else if (presetType === 'endOfMonth') {
      target = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 0, 0);
      presetTitle = 'Month End Milestone';
    } else {
      target = new Date(now.getFullYear() + 1, 0, 1, 0, 0, 0, 0);
      presetTitle = `New Year ${now.getFullYear() + 1}`;
    }

    if (!title.trim()) {
      setTitle(presetTitle);
    }
    setTargetDateStr(toLocalDateInput(target));
    setTargetTimeStr(toLocalTimeInput(target));
    setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim().slice(0, 100);
    if (!trimmedTitle) {
      setError('Please enter a title for your countdown.');
      return;
    }

    const combined = new Date(`${targetDateStr}T${targetTimeStr || '00:00'}:00`);
    if (isNaN(combined.getTime())) {
      setError('Please choose a valid target date and time.');
      return;
    }

    const trimmedNote = note.trim().slice(0, 300);
    const isoTarget = combined.toISOString();

    if (countdownToEdit && onUpdate) {
      onUpdate({
        ...countdownToEdit,
        title: trimmedTitle,
        targetDate: isoTarget,
        note: trimmedNote,
        color,
      });
    } else {
      onAdd({
        title: trimmedTitle,
        targetDate: isoTarget,
        startDate: new Date().toISOString(),
        note: trimmedNote,
        color,
        isPinned: false,
      });
    }

    resetForm();
    onClose();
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
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[calc(100%-2rem)] max-w-lg bg-surface-container-low border border-outline-variant/20 rounded-[2.5rem] shadow-2xl z-[101] overflow-hidden"
          >
            <div className="p-6 sm:p-8 flex flex-col gap-6 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-primary/15 flex items-center justify-center text-primary shrink-0">
                    <Hourglass size={20} />
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <h2 className="text-2xl font-headline font-light text-on-surface">
                      {countdownToEdit ? 'Edit Countdown' : 'New Countdown'}
                    </h2>
                    <p className="text-xs sm:text-sm text-on-surface-variant">
                      {countdownToEdit
                        ? 'Adjust your milestone date or details.'
                        : 'Count down to a milestone, challenge, or meaningful date.'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 rounded-full hover:bg-surface-container-high transition-colors text-on-surface-variant"
                  aria-label="Close modal"
                >
                  <X size={22} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant ml-1">
                    Title
                  </label>
                  <input
                    autoFocus
                    type="text"
                    maxLength={100}
                    value={title}
                    onChange={(e) => {
                      setTitle(e.target.value);
                      setError('');
                    }}
                    placeholder="e.g., 30-Day Meditation Milestone"
                    className="bg-surface-container-high/50 border border-outline-variant/20 rounded-2xl px-5 py-3.5 text-on-surface placeholder:text-on-surface-variant/40 focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant ml-1 flex items-center gap-1.5">
                      <Calendar size={12} />
                      Target Date
                    </label>
                    <input
                      type="date"
                      value={targetDateStr}
                      onChange={(e) => {
                        setTargetDateStr(e.target.value);
                        setError('');
                      }}
                      className="bg-surface-container-high/50 border border-outline-variant/20 rounded-2xl px-4 py-3.5 text-on-surface focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                      required
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant ml-1 flex items-center gap-1.5">
                      <Clock size={12} />
                      Target Time
                    </label>
                    <input
                      type="time"
                      value={targetTimeStr}
                      onChange={(e) => {
                        setTargetTimeStr(e.target.value);
                        setError('');
                      }}
                      className="bg-surface-container-high/50 border border-outline-variant/20 rounded-2xl px-4 py-3.5 text-on-surface focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                      required
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant ml-1">
                    Quick Presets
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: '7days' as const, label: '7-Day Challenge', sub: '+7d' },
                      { id: '30days' as const, label: '30-Day Goal', sub: '+30d' },
                      { id: 'endOfMonth' as const, label: 'End of Month', sub: 'Month' },
                      { id: 'newYear' as const, label: 'New Year', sub: 'Jan 1' },
                    ].map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => applyPreset(preset.id)}
                        className="px-4 py-2.5 rounded-xl bg-surface-container-high/30 border border-outline-variant/10 text-on-surface-variant hover:border-primary/30 hover:text-primary transition-all text-xs sm:text-sm text-left flex items-center justify-between"
                      >
                        <span className="truncate">{preset.label}</span>
                        <span className="text-[10px] font-bold opacity-60 shrink-0 ml-2">
                          {preset.sub}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant ml-1">
                    Note (Optional)
                  </label>
                  <input
                    type="text"
                    maxLength={300}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Why does this moment matter?"
                    className="bg-surface-container-high/50 border border-outline-variant/20 rounded-2xl px-5 py-3 text-sm text-on-surface placeholder:text-on-surface-variant/40 focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant ml-1">
                    Accent Color
                  </label>
                  <div className="flex items-center gap-3">
                    {COLOR_SWATCHES.map((swatch) => (
                      <button
                        key={swatch.value}
                        type="button"
                        onClick={() => setColor(swatch.value)}
                        title={swatch.name}
                        className={cn(
                          'w-8 h-8 rounded-full transition-all flex items-center justify-center',
                          color === swatch.value
                            ? 'ring-2 ring-offset-2 ring-offset-surface-container-low ring-on-surface scale-110'
                            : 'opacity-70 hover:opacity-100'
                        )}
                        style={{ backgroundColor: swatch.value }}
                      />
                    ))}
                  </div>
                </div>

                {error && (
                  <p className="text-xs font-medium text-rose-500 ml-1">{error}</p>
                )}

                <div className="pt-2 flex gap-3">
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
                    {countdownToEdit ? 'Save Changes' : 'Create Countdown'}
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

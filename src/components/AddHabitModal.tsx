import React, { useState } from 'react';
import { 
  X, 
  Activity, 
  Moon, 
  BookOpen, 
  Map, 
  Ban, 
  Sprout, 
  Wind, 
  Sun, 
  Droplets, 
  Zap, 
  Flame, 
  Cloud, 
  Coffee, 
  Heart, 
  Brain, 
  Leaf, 
  Trophy, 
  Star,
  Check,
  Dumbbell,
  Bike,
  Timer,
  GlassWater,
  Briefcase,
  Laptop,
  PenTool,
  CheckSquare,
  Music,
  Smile,
  CloudRain,
  Anchor,
  Users,
  MessageCircle,
  Camera,
  Gift,
  Apple,
  Utensils,
  Home,
  Car,
  Plane,
  DollarSign,
  ShoppingBag,
  Code,
  Bath,
  Bed,
  Brush,
  ChefHat,
  Dna,
  Eye,
  Fish,
  Gamepad2,
  GraduationCap,
  Hammer,
  Key,
  Languages,
  Library,
  Lightbulb,
  Lock,
  Mail,
  Microscope,
  Mountain,
  Palette,
  Phone,
  Pill,
  Scissors,
  Shield,
  Shirt,
  Speaker,
  Stethoscope,
  Target,
  Tent,
  Ticket,
  Tv,
  Umbrella,
  Video,
  Wallet,
  Watch,
  Wrench
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { Habit } from '../types';

interface AddHabitModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (habit: Habit) => void;
  habitToEdit?: Habit | null;
}

const ICONS = [
  { name: 'Activity', icon: Activity },
  { name: 'Moon', icon: Moon },
  { name: 'BookOpen', icon: BookOpen },
  { name: 'Map', icon: Map },
  { name: 'Ban', icon: Ban },
  { name: 'Sprout', icon: Sprout },
  { name: 'Wind', icon: Wind },
  { name: 'Sun', icon: Sun },
  { name: 'Droplets', icon: Droplets },
  { name: 'Zap', icon: Zap },
  { name: 'Flame', icon: Flame },
  { name: 'Cloud', icon: Cloud },
  { name: 'Coffee', icon: Coffee },
  { name: 'Heart', icon: Heart },
  { name: 'Brain', icon: Brain },
  { name: 'Leaf', icon: Leaf },
  { name: 'Trophy', icon: Trophy },
  { name: 'Star', icon: Star },
  { name: 'Dumbbell', icon: Dumbbell },
  { name: 'Bike', icon: Bike },
  { name: 'Timer', icon: Timer },
  { name: 'GlassWater', icon: GlassWater },
  { name: 'Briefcase', icon: Briefcase },
  { name: 'Laptop', icon: Laptop },
  { name: 'PenTool', icon: PenTool },
  { name: 'CheckSquare', icon: CheckSquare },
  { name: 'Music', icon: Music },
  { name: 'Smile', icon: Smile },
  { name: 'CloudRain', icon: CloudRain },
  { name: 'Anchor', icon: Anchor },
  { name: 'Users', icon: Users },
  { name: 'MessageCircle', icon: MessageCircle },
  { name: 'Camera', icon: Camera },
  { name: 'Gift', icon: Gift },
  { name: 'Apple', icon: Apple },
  { name: 'Utensils', icon: Utensils },
  { name: 'Home', icon: Home },
  { name: 'Car', icon: Car },
  { name: 'Plane', icon: Plane },
  { name: 'DollarSign', icon: DollarSign },
  { name: 'ShoppingBag', icon: ShoppingBag },
  { name: 'Code', icon: Code },
  { name: 'Bath', icon: Bath },
  { name: 'Bed', icon: Bed },
  { name: 'Brush', icon: Brush },
  { name: 'ChefHat', icon: ChefHat },
  { name: 'Dna', icon: Dna },
  { name: 'Eye', icon: Eye },
  { name: 'Fish', icon: Fish },
  { name: 'Gamepad2', icon: Gamepad2 },
  { name: 'GraduationCap', icon: GraduationCap },
  { name: 'Hammer', icon: Hammer },
  { name: 'Key', icon: Key },
  { name: 'Languages', icon: Languages },
  { name: 'Library', icon: Library },
  { name: 'Lightbulb', icon: Lightbulb },
  { name: 'Lock', icon: Lock },
  { name: 'Mail', icon: Mail },
  { name: 'Microscope', icon: Microscope },
  { name: 'Mountain', icon: Mountain },
  { name: 'Palette', icon: Palette },
  { name: 'Phone', icon: Phone },
  { name: 'Pill', icon: Pill },
  { name: 'Scissors', icon: Scissors },
  { name: 'Shield', icon: Shield },
  { name: 'Shirt', icon: Shirt },
  { name: 'Speaker', icon: Speaker },
  { name: 'Stethoscope', icon: Stethoscope },
  { name: 'Target', icon: Target },
  { name: 'Tent', icon: Tent },
  { name: 'Ticket', icon: Ticket },
  { name: 'Tv', icon: Tv },
  { name: 'Umbrella', icon: Umbrella },
  { name: 'Video', icon: Video },
  { name: 'Wallet', icon: Wallet },
  { name: 'Watch', icon: Watch },
  { name: 'Wrench', icon: Wrench },
];

const COLORS = [
  { name: 'Primary', class: 'bg-primary', text: 'text-primary' },
  { name: 'Secondary', class: 'bg-secondary', text: 'text-secondary' },
  { name: 'Amber', class: 'bg-amber-500', text: 'text-amber-500' },
  { name: 'Emerald', class: 'bg-emerald-500', text: 'text-emerald-500' },
  { name: 'Rose', class: 'bg-rose-500', text: 'text-rose-500' },
  { name: 'Indigo', class: 'bg-indigo-500', text: 'text-indigo-500' },
  { name: 'Violet', class: 'bg-violet-500', text: 'text-violet-500' },
  { name: 'Cyan', class: 'bg-cyan-500', text: 'text-cyan-500' },
  { name: 'Orange', class: 'bg-orange-500', text: 'text-orange-500' },
  { name: 'Lime', class: 'bg-lime-500', text: 'text-lime-500' },
  { name: 'Fuchsia', class: 'bg-fuchsia-500', text: 'text-fuchsia-500' },
  { name: 'Sky', class: 'bg-sky-500', text: 'text-sky-500' },
];

export function AddHabitModal({ isOpen, onClose, onAdd, habitToEdit }: AddHabitModalProps) {
  const [name, setName] = useState(habitToEdit?.name || '');
  const [type, setType] = useState<'ritual' | 'pattern'>(habitToEdit?.type || 'ritual');
  const [subtitle, setSubtitle] = useState(habitToEdit?.subtitle || '');
  const [selectedIcon, setSelectedIcon] = useState(
    habitToEdit ? ICONS.find(i => i.icon === habitToEdit.icon) || ICONS[0] : ICONS[0]
  );
  const [selectedColor, setSelectedColor] = useState(
    habitToEdit ? COLORS.find(c => c.class === habitToEdit.color) || COLORS[0] : COLORS[0]
  );
  const [timerHours, setTimerHours] = useState(
    habitToEdit?.timerDuration ? Math.floor(habitToEdit.timerDuration / 3600).toString() : ''
  );
  const [timerMinutes, setTimerMinutes] = useState(
    habitToEdit?.timerDuration ? Math.floor((habitToEdit.timerDuration % 3600) / 60).toString() : ''
  );
  const [timerSeconds, setTimerSeconds] = useState(
    habitToEdit?.timerDuration ? (habitToEdit.timerDuration % 60).toString() : ''
  );
  const [reminderFrequency, setReminderFrequency] = useState<'daily' | 'weekly' | 'monthly' | 'none'>(
    habitToEdit?.reminderFrequency || 'none'
  );
  const [reminderTime, setReminderTime] = useState(habitToEdit?.reminderTime || '08:00');
  const [reminderDayOfWeek, setReminderDayOfWeek] = useState<number>(habitToEdit?.reminderDayOfWeek ?? 1);
  const [reminderDayOfMonth, setReminderDayOfMonth] = useState<number>(habitToEdit?.reminderDayOfMonth ?? 1);
  const [isIconGridOpen, setIsIconGridOpen] = useState(false);

  React.useEffect(() => {
    if (habitToEdit) {
      setName(habitToEdit.name);
      setType(habitToEdit.type);
      setSubtitle(habitToEdit.subtitle);
      setSelectedIcon(ICONS.find(i => i.icon === habitToEdit.icon) || ICONS[0]);
      setSelectedColor(COLORS.find(c => c.class === habitToEdit.color) || COLORS[0]);
      setTimerHours(habitToEdit.timerDuration ? Math.floor(habitToEdit.timerDuration / 3600).toString() : '');
      setTimerMinutes(habitToEdit.timerDuration ? Math.floor((habitToEdit.timerDuration % 3600) / 60).toString() : '');
      setTimerSeconds(habitToEdit.timerDuration ? (habitToEdit.timerDuration % 60).toString() : '');
      setReminderFrequency(habitToEdit.reminderFrequency || 'none');
      setReminderTime(habitToEdit.reminderTime || '08:00');
      setReminderDayOfWeek(habitToEdit.reminderDayOfWeek ?? 1);
      setReminderDayOfMonth(habitToEdit.reminderDayOfMonth ?? 1);
    } else {
      resetForm();
    }
  }, [habitToEdit]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const h = parseInt(timerHours) || 0;
    const m = parseInt(timerMinutes) || 0;
    const s = parseInt(timerSeconds) || 0;
    const totalSeconds = h * 3600 + m * 60 + s;

    const habitData: Habit = {
      id: habitToEdit?.id || Math.random().toString(36).substr(2, 9),
      name,
      type,
      subtitle,
      color: selectedColor.class,
      textColor: selectedColor.text,
      icon: selectedIcon.icon,
      streak: habitToEdit?.streak || 0,
      progress: habitToEdit?.progress || 0,
      completed: habitToEdit?.completed || false,
      isArchived: habitToEdit?.isArchived || false,
      timerDuration: totalSeconds > 0 ? totalSeconds : undefined,
      reminderFrequency: reminderFrequency !== 'none' ? reminderFrequency : undefined,
      reminderTime: reminderFrequency !== 'none' ? reminderTime : undefined,
      reminderDayOfWeek: reminderFrequency === 'weekly' ? reminderDayOfWeek : undefined,
      reminderDayOfMonth: reminderFrequency === 'monthly' ? reminderDayOfMonth : undefined,
    };

    onAdd(habitData);
    resetForm();
    onClose();
  };

  const resetForm = () => {
    setName('');
    setType('ritual');
    setSubtitle('');
    setSelectedIcon(ICONS[0]);
    setSelectedColor(COLORS[0]);
    setTimerHours('');
    setTimerMinutes('');
    setTimerSeconds('');
    setReminderFrequency('none');
    setReminderTime('08:00');
    setReminderDayOfWeek(1);
    setReminderDayOfMonth(1);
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
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg bg-surface-container-low border border-outline-variant/20 rounded-[2.5rem] shadow-2xl z-[101] overflow-hidden max-h-[90vh] overflow-y-auto"
          >
            <div className="p-8 flex flex-col gap-8">
              <div className="flex items-center justify-between">
                <div className="flex flex-col gap-1">
                  <h2 className="text-2xl font-headline font-light text-on-surface">
                    {habitToEdit ? 'Edit Habit' : 'Add New Habit'}
                  </h2>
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
                  <label className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant ml-1">Name</label>
                  <input 
                    autoFocus
                    type="text" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Morning Meditation"
                    className="h-12 bg-surface-container-high/50 border border-outline-variant/20 rounded-2xl px-5 text-on-surface placeholder:text-on-surface-variant/40 focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                    required
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant ml-1">Type</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setType('ritual')}
                      className={cn(
                        "h-12 flex items-center justify-center gap-3 px-4 rounded-2xl border transition-all",
                        type === 'ritual' 
                          ? "bg-primary/10 border-primary text-primary shadow-sm" 
                          : "bg-surface-container-high/30 border-outline-variant/10 text-on-surface-variant hover:border-outline-variant/30"
                      )}
                    >
                      <Sprout size={20} />
                      <span className="text-xs font-bold uppercase tracking-widest">Good Habit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setType('pattern')}
                      className={cn(
                        "h-12 flex items-center justify-center gap-3 px-4 rounded-2xl border transition-all",
                        type === 'pattern' 
                          ? "bg-secondary/10 border-secondary text-secondary shadow-sm" 
                          : "bg-surface-container-high/30 border-outline-variant/10 text-on-surface-variant hover:border-outline-variant/30"
                      )}
                    >
                      <Wind size={20} />
                      <span className="text-xs font-bold uppercase tracking-widest">Bad Habit</span>
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant ml-1">Visual Identity</label>
                  <div className="flex items-center gap-3 h-12 px-2 bg-surface-container-high/30 rounded-2xl border border-outline-variant/10">
                    <button
                      type="button"
                      onClick={() => setIsIconGridOpen(!isIconGridOpen)}
                      className={cn(
                        "w-8 h-8 rounded-full flex items-center justify-center transition-all shadow-sm shrink-0",
                        selectedColor.class,
                        "text-on-primary"
                      )}
                    >
                      <selectedIcon.icon size={18} />
                    </button>
                    <div className="flex-1 flex items-center gap-2 overflow-x-auto scrollbar-hide py-1 px-1">
                      {COLORS.map((color) => (
                        <button
                          key={color.name}
                          type="button"
                          onClick={() => setSelectedColor(color)}
                          className={cn(
                            "w-6 h-6 rounded-full transition-all relative flex items-center justify-center shrink-0",
                            color.class,
                            selectedColor.name === color.name 
                              ? "ring-2 ring-offset-1 ring-offset-surface-container-low ring-primary" 
                              : "hover:scale-110"
                          )}
                        >
                          {selectedColor.name === color.name && <Check size={10} className="text-on-primary" />}
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  <AnimatePresence>
                    {isIconGridOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="grid grid-cols-8 gap-1.5 h-[140px] overflow-y-auto p-2 mt-1 bg-surface-container-high/20 rounded-xl border border-outline-variant/5 scrollbar-hide">
                          {ICONS.map((item) => (
                            <button
                              key={item.name}
                              type="button"
                              onClick={() => {
                                setSelectedIcon(item);
                                setIsIconGridOpen(false);
                              }}
                              className={cn(
                                "w-9 h-9 rounded-lg flex items-center justify-center transition-all relative group",
                                selectedIcon.name === item.name 
                                  ? "bg-primary text-on-primary shadow-md shadow-primary/20" 
                                  : "bg-surface-container-high/50 text-on-surface-variant hover:bg-surface-container-high"
                              )}
                            >
                              <item.icon size={16} />
                            </button>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant ml-1">Timer (Optional)</label>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="relative">
                      <input 
                        type="number" 
                        value={timerHours}
                        onChange={(e) => setTimerHours(e.target.value)}
                        placeholder="0"
                        min="0"
                        className="w-full h-12 bg-surface-container-high/50 border border-outline-variant/20 rounded-2xl px-5 text-on-surface placeholder:text-on-surface-variant/40 focus:ring-2 focus:ring-primary/20 outline-none transition-all text-center pr-10"
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-bold text-on-surface-variant/40 pointer-events-none">H</span>
                    </div>
                    <div className="relative">
                      <input 
                        type="number" 
                        value={timerMinutes}
                        onChange={(e) => setTimerMinutes(e.target.value)}
                        placeholder="0"
                        min="0"
                        max="59"
                        className="w-full h-12 bg-surface-container-high/50 border border-outline-variant/20 rounded-2xl px-5 text-on-surface placeholder:text-on-surface-variant/40 focus:ring-2 focus:ring-primary/20 outline-none transition-all text-center pr-10"
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-bold text-on-surface-variant/40 pointer-events-none">M</span>
                    </div>
                    <div className="relative">
                      <input 
                        type="number" 
                        value={timerSeconds}
                        onChange={(e) => setTimerSeconds(e.target.value)}
                        placeholder="0"
                        min="0"
                        max="59"
                        className="w-full h-12 bg-surface-container-high/50 border border-outline-variant/20 rounded-2xl px-5 text-on-surface placeholder:text-on-surface-variant/40 focus:ring-2 focus:ring-primary/20 outline-none transition-all text-center pr-10"
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-bold text-on-surface-variant/40 pointer-events-none">S</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant ml-1">Reminder</label>
                  <div className="flex items-center gap-2">
                    <select
                      value={reminderFrequency}
                      onChange={(e) => setReminderFrequency(e.target.value as any)}
                      className="flex-1 h-12 bg-surface-container-high/50 border border-outline-variant/20 rounded-2xl px-4 text-xs font-bold uppercase tracking-widest text-on-surface focus:ring-2 focus:ring-primary/20 outline-none transition-all appearance-none cursor-pointer"
                    >
                      <option value="none">None</option>
                      <option value="daily">Daily</option>
                      <option value="weekly">Weekly</option>
                      <option value="monthly">Monthly</option>
                    </select>

                    <AnimatePresence mode="wait">
                      {reminderFrequency === 'weekly' && (
                        <motion.select
                          key="weekly-select"
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -10 }}
                          value={reminderDayOfWeek}
                          onChange={(e) => setReminderDayOfWeek(parseInt(e.target.value))}
                          className="w-24 h-12 bg-surface-container-high/50 border border-outline-variant/20 rounded-2xl px-3 text-xs font-bold uppercase tracking-widest text-on-surface focus:ring-2 focus:ring-primary/20 outline-none transition-all appearance-none cursor-pointer text-center"
                        >
                          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day, idx) => (
                            <option key={idx} value={idx}>{day}</option>
                          ))}
                        </motion.select>
                      )}

                      {reminderFrequency === 'monthly' && (
                        <motion.div
                          key="monthly-input"
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -10 }}
                          className="relative w-20"
                        >
                          <input 
                            type="number" 
                            min="1"
                            max="31"
                            value={reminderDayOfMonth}
                            onChange={(e) => setReminderDayOfMonth(parseInt(e.target.value) || 1)}
                            className="w-full h-12 bg-surface-container-high/50 border border-outline-variant/20 rounded-2xl px-3 text-xs font-bold text-on-surface focus:ring-2 focus:ring-primary/20 outline-none transition-all text-center"
                          />
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {reminderFrequency !== 'none' && (
                      <div className="relative group/time">
                        <input 
                          type="time" 
                          value={reminderTime}
                          onChange={(e) => setReminderTime(e.target.value)}
                          className="w-32 h-12 bg-surface-container-high/50 border border-outline-variant/20 rounded-2xl px-4 text-xs font-bold text-on-surface focus:ring-2 focus:ring-primary/20 outline-none transition-all text-center pl-10 [color-scheme:dark] [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:cursor-pointer"
                        />
                        <Watch size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant/60 group-hover/time:text-primary transition-colors pointer-events-none" />
                      </div>
                    )}
                  </div>
                </div>



                <div className="pt-4 flex gap-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 h-12 px-6 rounded-2xl bg-surface-container-high text-on-surface font-bold uppercase tracking-widest text-xs hover:bg-surface-container-highest transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 h-12 px-6 rounded-2xl bg-primary text-on-primary font-bold uppercase tracking-widest text-xs shadow-lg shadow-primary/20 hover:opacity-90 transition-all"
                  >
                    {habitToEdit ? 'Save Changes' : 'Create Habit'}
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

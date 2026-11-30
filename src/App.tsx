import React, { useState, useEffect, useLayoutEffect, useCallback, useRef, useMemo } from 'react';
import { 
  Home, 
  CheckCircle2, 
  Bell, 
  Settings, 
  Edit,
  Pen,
  Plus, 
  Search, 
  ChevronRight, 
  ChevronLeft,
  PlusCircle, 
  ArrowUp,
  User as UserIcon,
  ChevronDown,
  MoreVertical,
  Activity,
  Mic,
  MicOff,
  Image as ImageIcon,
  Paperclip,
  MousePointer2,
  Sprout,
  Wind,
  Moon,
  Sun,
  Droplets,
  Zap,
  Flame,
  Cloud,
  BookOpen,
  Coffee,
  Heart,
  Brain,
  Leaf,
  Trophy,
  Map,
  Ban,
  Pencil,
  Award,
  Star,
  Check,
  Calendar,
  Trash2,
  Archive,
  X,
  LogOut,
  LogIn,
  Volume2,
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
  Wrench,
  Play,
  Pause,
  RotateCcw,
  Maximize2,
  Pin,
  HelpCircle,
  TrendingUp,
  BarChart3,
  FileSpreadsheet,
  Layers,
  Sparkles,
  ExternalLink,
  MoreHorizontal,
  Hourglass
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  onAuthStateChanged, 
  signOut,
  User
} from 'firebase/auth';
import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  onSnapshot, 
  query, 
  where, 
  deleteDoc, 
  addDoc, 
  updateDoc,
  serverTimestamp,
  orderBy,
  limit,
  getDocs,
  getDocFromServer,
  writeBatch
} from 'firebase/firestore';
import { auth, db } from './firebase';
import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import { cn } from './lib/utils';
import { 
  Milestone, 
  Message, 
  Habit,
  Timer as TimerType,
  Countdown
} from './types';
import { CountdownView } from './components/CountdownView';
import { AddCountdownModal } from './components/AddCountdownModal';
import { TimerView } from './components/TimerView';
import { AddTimerModal } from './components/AddTimerModal';

// Test Firestore connection
async function testFirestoreConnection() {
  try {
    await getDocFromServer(doc(db, '_connection_test', 'test'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error("Please check your Firebase configuration. The client is offline.");
    }
  }
}
testFirestoreConnection();

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  }
}

import {
  DndContext,
  DragOverlay,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { CalendarView } from './components/CalendarView';
import { AddHabitModal } from './components/AddHabitModal';
import { HabitDetailModal } from './components/HabitDetailModal';

const iconMap: Record<string, any> = {
  Activity, Moon, BookOpen, Map, Ban, Sprout, Wind, Sun, Droplets, Zap, Flame, Cloud, Coffee, Heart, Brain, Leaf, Trophy, Star,
  Dumbbell, Bike, Timer, GlassWater, Briefcase, Laptop, PenTool, CheckSquare, Music, Smile, CloudRain, Anchor, Users, MessageCircle,
  Camera, Gift, Apple, Utensils, Home, Car, Plane, DollarSign, ShoppingBag, Code,
  Bath, Bed, Brush, ChefHat, Dna, Eye, Fish, Gamepad2, GraduationCap, Hammer, Key, Languages, Library, Lightbulb, Lock, Mail,
  Microscope, Mountain, Palette, Phone, Pill, Scissors, Shield, Shirt, Speaker, Stethoscope, Target, Tent, Ticket, Tv, Umbrella,
  Video, Wallet, Watch, Wrench
};

const consistencyData = [
  { name: 'Mon', value: 40 },
  { name: 'Tue', value: 35 },
  { name: 'Wed', value: 55 },
  { name: 'Thu', value: 45 },
  { name: 'Fri', value: 70 },
  { name: 'Sat', value: 30 },
  { name: 'Sun', value: 60 },
];

const Heatmap = ({ color, logs = [] }: { color: string, logs?: any[] }) => {
  const [hoveredDay, setHoveredDay] = useState<{ date: string, active: boolean, x: number, y: number } | null>(null);
  
  // Generate data for 53 weeks to ensure we cover a full year
  const today = new Date();
  const weeks: { date: Date, dateStr: string, active: boolean }[][] = [];
  
  // Find the start date (52 weeks ago, adjusted to the nearest Sunday)
  const startDate = new Date(today);
  startDate.setDate(today.getDate() - 364);
  while (startDate.getDay() !== 0) {
    startDate.setDate(startDate.getDate() - 1);
  }

  let currentDate = new Date(startDate);
  for (let w = 0; w < 53; w++) {
    const week = [];
    for (let d = 0; d < 7; d++) {
      if (currentDate > today) {
        week.push(null);
      } else {
        const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(currentDate.getDate()).padStart(2, '0')}`;
        week.push({
          date: new Date(currentDate),
          dateStr,
          active: logs.some(log => log.date === dateStr)
        });
      }
      currentDate.setDate(currentDate.getDate() + 1);
    }
    weeks.push(week);
  }

  // Calculate month labels and their positions
  const monthLabels: { month: string, index: number }[] = [];
  let lastMonth = -1;
  weeks.forEach((week, i) => {
    const firstDay = week.find(d => d !== null);
    if (firstDay && firstDay.date.getMonth() !== lastMonth) {
      lastMonth = firstDay.date.getMonth();
      monthLabels.push({
        month: firstDay.date.toLocaleString('default', { month: 'short' }),
        index: i
      });
    }
  });

  return (
    <div className="flex flex-col gap-3 relative">
      <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-1">
        <div className="relative flex h-4 w-full">
          {monthLabels.map((label, i) => (
            <span 
              key={i} 
              className="absolute opacity-40 whitespace-nowrap"
              style={{ left: `${(label.index / weeks.length) * 100}%` }}
            >
              {label.month}
            </span>
          ))}
        </div>
        <div className="flex items-center gap-2 shrink-0 ml-4">
          <span className="opacity-40">Less</span>
          <div className="flex gap-1">
            <div className="w-2.5 h-2.5 rounded-[2px] bg-surface-container-highest opacity-10" />
            {[0.3, 0.6, 1].map((op, i) => (
              <div key={i} className={cn("w-2.5 h-2.5 rounded-[2px]", color)} style={{ opacity: op }} />
            ))}
          </div>
          <span className="opacity-40">More</span>
        </div>
      </div>

      <div className="flex gap-1 overflow-x-auto pb-2 scrollbar-hide">
        {weeks.map((week, i) => (
          <div key={i} className="flex flex-col gap-1 shrink-0">
            {week.map((day, j) => (
              <div 
                key={j} 
                onMouseEnter={(e) => {
                  if (day) {
                    const rect = e.currentTarget.getBoundingClientRect();
                    setHoveredDay({
                      date: day.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
                      active: day.active,
                      x: rect.left + rect.width / 2,
                      y: rect.top
                    });
                  }
                }}
                onMouseLeave={() => setHoveredDay(null)}
                className={cn(
                  "w-2.5 h-2.5 rounded-[2px] transition-all hover:ring-1 hover:ring-primary cursor-pointer",
                  !day ? "invisible" : (day.active ? color : "bg-surface-container-highest opacity-10")
                )}
                style={{ opacity: day?.active ? 1 : undefined }}
              />
            ))}
          </div>
        ))}
      </div>

      <AnimatePresence>
        {hoveredDay && (
          <motion.div
            initial={{ opacity: 0, y: 5, x: -50 }}
            animate={{ opacity: 1, y: -35, x: -50 }}
            exit={{ opacity: 0, y: 5, x: -50 }}
            className="fixed z-[100] px-3 py-1.5 bg-surface-container-highest text-on-surface text-[10px] font-bold rounded-lg shadow-xl pointer-events-none whitespace-nowrap border border-outline-variant/20"
            style={{ 
              left: hoveredDay.x,
              top: hoveredDay.y
            }}
          >
            <div className="flex flex-col items-center">
              <span>{hoveredDay.date}</span>
              <span className={cn("text-[9px] uppercase tracking-tighter", hoveredDay.active ? "text-primary" : "text-on-surface-variant")}>
                {hoveredDay.active ? "Completed" : "No entry"}
              </span>
            </div>
            <div className="absolute bottom-[-4px] left-1/2 -translate-x-1/2 w-2 h-2 bg-surface-container-highest rotate-45 border-r border-b border-outline-variant/20" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const SortableHabitItem = ({ 
  habit, 
  isEditing, 
  onEdit, 
  onArchive, 
  onDelete, 
  onToggle, 
  progress,
  streak,
  onStartTimer,
  isActiveTimer,
  onClick
}: { 
  habit: Habit, 
  isEditing: boolean, 
  onEdit: (h: Habit) => void, 
  onArchive: (id: string) => void | Promise<void>, 
  onDelete: (id: string) => void | Promise<void>, 
  onToggle: (id: string) => void | Promise<void>,
  progress: number,
  streak: number,
  onStartTimer?: (h: Habit) => void,
  isActiveTimer?: boolean,
  onClick?: () => void,
  key?: string
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: habit.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 0,
    opacity: isDragging ? 0.3 : 1,
  };

  return (
    <motion.div 
      ref={setNodeRef} 
      style={style} 
      animate={{
        backgroundColor: progress === 100 ? 'rgba(163, 177, 138, 0.08)' : 'rgba(255, 255, 255, 0.02)',
        scale: isActiveTimer ? [1, 1.01, 1] : 1,
        boxShadow: isActiveTimer 
          ? '0 0 20px rgba(163, 177, 138, 0.1)' 
          : 'none',
      }}
      transition={{
        scale: { duration: 2, repeat: Infinity, ease: "easeInOut" },
        backgroundColor: { duration: 0.5 }
      }}
      className={cn(
        "p-6 rounded-3xl border flex items-center justify-between group hover:bg-surface-container-low transition-all relative overflow-hidden",
        progress === 100 ? "border-primary/10" : "border-outline-variant/5"
      )}
    >
      {progress === 100 && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent pointer-events-none"
        />
      )}
      <div 
        onClick={onClick}
        className="flex items-center gap-3.5 flex-1 z-10 cursor-pointer"
      >
        <div 
          {...attributes} 
          {...listeners} 
          onClick={(e) => e.stopPropagation()}
          className="cursor-grab active:cursor-grabbing p-1 -ml-2 text-on-surface-variant/30 hover:text-on-surface-variant transition-colors"
        >
          <MoreVertical size={20} />
        </div>
        <div className="w-14 h-14 rounded-2xl bg-surface-container-high flex items-center justify-center group-hover:scale-110 transition-transform">
          {habit.icon && <habit.icon size={24} className={habit.textColor} />}
        </div>
        <div className="flex flex-col">
          <h4 className="text-lg font-medium text-on-surface">{habit.name}</h4>
          <div className="flex items-center gap-2">
            <p className="text-sm text-on-surface-variant">
              {streak} day streak
            </p>
            {habit.reminderTime && (
              <>
                <span className="w-1 h-1 rounded-full bg-on-surface-variant/20" />
                <div className="flex items-center gap-1 text-[10px] font-bold text-primary uppercase tracking-widest">
                  <Bell size={10} />
                  <span>{habit.reminderTime}</span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <AnimatePresence>
          {isEditing && (
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="flex items-center gap-2 mr-2"
            >
              <button 
                onClick={() => onEdit(habit)}
                className="w-8 h-8 flex items-center justify-center rounded-full bg-surface-container-high text-on-surface-variant hover:text-primary hover:bg-primary/10 transition-all"
                title="Edit"
              >
                <Pencil size={14} className="shrink-0" />
              </button>
              <button 
                onClick={() => onArchive(habit.id)}
                className="w-8 h-8 flex items-center justify-center rounded-full bg-surface-container-high text-on-surface-variant hover:text-amber-500 hover:bg-amber-500/10 transition-all"
                title="Archive"
              >
                <Archive size={14} className="shrink-0" />
              </button>
              <button 
                onClick={() => onDelete(habit.id)}
                className="w-8 h-8 flex items-center justify-center rounded-full bg-surface-container-high text-on-surface-variant hover:text-rose-500 hover:bg-rose-500/10 transition-all"
                title="Delete"
              >
                <Trash2 size={14} className="shrink-0" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div className="flex items-center gap-4">
        {habit.timerDuration && progress !== 100 && (
          <button 
            onClick={() => onStartTimer?.(habit)}
            className={cn(
              "p-2.5 rounded-full transition-all flex items-center justify-center",
              isActiveTimer 
                ? "bg-primary text-on-primary shadow-lg shadow-primary/20" 
                : "bg-surface-container-high text-on-surface-variant hover:text-primary hover:bg-primary/10"
            )}
            title="Start timer"
          >
            <Timer size={18} />
          </button>
        )}
        <button 
          onClick={() => onToggle(habit.id)}
          className={cn(
            "w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all",
            progress === 100
              ? `${habit.color} border-transparent text-on-primary` 
              : "border-outline-variant group-hover:border-primary/50"
          )}
        >
          {progress === 100 && <Check size={16} />}
        </button>
      </div>
    </motion.div>
  );
};

const WelcomeScreen = ({ onComplete }: { onComplete: () => void }) => {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] bg-background flex items-center justify-center p-6"
    >
      <div className="max-w-2xl w-full text-center flex flex-col items-center gap-8">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="w-24 h-24 rounded-[2rem] bg-primary/10 flex items-center justify-center text-primary"
        >
          <Sprout size={48} />
        </motion.div>
        
        <div className="flex flex-col gap-4">
          <motion.h1 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-5xl font-headline font-light text-on-surface"
          >
            Welcome to <span className="text-primary font-medium">Habio</span>
          </motion.h1>
          <motion.p 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-xl text-on-surface-variant font-light leading-relaxed"
          >
            Your journey towards stillness and consistency starts here. 
            Refine your routines, find your flow, and grow with mindful AI guidance.
          </motion.p>
        </div>

        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full mt-4"
        >
          {[
            { icon: Zap, title: "Track Momentum", desc: "Build streaks and see your progress grow." },
            { icon: Brain, title: "AI Insights", desc: "Get personalized guidance for your journey." },
            { icon: Timer, title: "Mindful Focus", desc: "Use built-in timers to stay present." }
          ].map((feature, i) => (
            <div key={i} className="bg-surface-container-low p-6 rounded-3xl border border-outline-variant/10 flex flex-col items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-surface-container-high flex items-center justify-center text-primary">
                <feature.icon size={20} />
              </div>
              <h3 className="font-medium text-on-surface">{feature.title}</h3>
              <p className="text-xs text-on-surface-variant">{feature.desc}</p>
            </div>
          ))}
        </motion.div>

        <motion.button
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6 }}
          onClick={onComplete}
          className="mt-8 h-14 px-10 rounded-2xl bg-primary text-on-primary font-bold uppercase tracking-widest hover:opacity-90 transition-all shadow-xl shadow-primary/20"
        >
          Begin Your Journey
        </motion.button>
      </div>
    </motion.div>
  );
};

const Login = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async () => {
    if (isLoading) return;
    
    setIsLoading(true);
    setError(null);
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      
      // Create/Update user document
      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL,
        lastLogin: serverTimestamp()
      }, { merge: true });
    } catch (err: any) {
      console.error("Login Error:", err);
      if (err.code === 'auth/cancelled-popup-request') {
        setError("A login request is already in progress. Please wait or check your popups.");
      } else if (err.code === 'auth/popup-closed-by-user') {
        setError("The login popup was closed. Please try again.");
      } else if (err.code === 'auth/popup-blocked') {
        setError("The login popup was blocked by your browser. Please allow popups for this site.");
      } else {
        setError("An error occurred during login. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen w-full bg-background gap-8">
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 rounded-3xl bg-primary/20 flex items-center justify-center text-primary">
          <Zap size={32} fill="currentColor" />
        </div>
        <h1 className="text-4xl font-headline font-light text-on-surface">Habio</h1>
      </div>
      <div className="flex flex-col items-center gap-4 max-w-sm text-center">
        <h2 className="text-2xl font-headline font-medium text-on-surface">Welcome to Stillness</h2>
        <p className="text-on-surface-variant">Your journey towards mindful habits begins with a single step. Sign in to sync your progress across the universe.</p>
      </div>
      
      <div className="flex flex-col items-center gap-4">
        <button 
          onClick={handleLogin}
          disabled={isLoading}
          className={cn(
            "flex items-center gap-3 px-8 py-4 bg-primary text-on-primary rounded-2xl font-bold hover:opacity-90 transition-all shadow-xl shadow-primary/20",
            isLoading && "opacity-50 cursor-not-allowed"
          )}
        >
          {isLoading ? (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            >
              <RotateCcw size={20} />
            </motion.div>
          ) : (
            <LogIn size={20} />
          )}
          {isLoading ? "Connecting..." : "Continue with Google"}
        </button>
        
        {error && (
          <motion.p 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-rose-500 text-sm font-medium"
          >
            {error}
          </motion.p>
        )}
      </div>
    </div>
  );
};

const getLocalDateString = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export default function App() {
  const [aiModel, setAiModel] = useState('gemini-flash-latest');
  const [showAiSuggestions, setShowAiSuggestions] = useState(true);
  const [isAiSettingsModalOpen, setIsAiSettingsModalOpen] = useState(false);
  const [aiPersonality, setAiPersonality] = useState('Mindful');
  const [aiResponseLength, setAiResponseLength] = useState('Concise');
  const [isProactiveEnabled, setIsProactiveEnabled] = useState(true);
  
  const [user, setUser] = useState<User | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('Home');
  const [habitsList, setHabitsList] = useState<Habit[]>([]);
  const [habitLogs, setHabitLogs] = useState<any[]>([]);
  const [chatInput, setChatInput] = useState('');
  
  const todayRef = useRef(new Date());
  useEffect(() => {
    todayRef.current.setHours(0, 0, 0, 0);
  }, []);

  const [selectedDate, setSelectedDate] = useState(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  });
  
  const [viewDate, setViewDate] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: "Welcome to Habio. I'm your mindful guide, here to help you refine your journey. How can I support your consistency today?"
    }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isInIframe, setIsInIframe] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobileChatOpen, setIsMobileChatOpen] = useState(false);

  useEffect(() => {
    setIsInIframe(window.self !== window.top);
  }, []);
  const [showScrollBottom, setShowScrollBottom] = useState(false);
  const [hasSeenWelcome, setHasSeenWelcome] = useState<boolean | null>(null);
  const [isAddHabitModalOpen, setIsAddHabitModalOpen] = useState(false);
  const [selectedHabitForDetail, setSelectedHabitForDetail] = useState<Habit | null>(null);
  const [isHabitDetailModalOpen, setIsHabitDetailModalOpen] = useState(false);
  const [habitToEdit, setHabitToEdit] = useState<Habit | null>(null);
  const [isEditingGoodHabits, setIsEditingGoodHabits] = useState(false);
  const [isEditingBadHabits, setIsEditingBadHabits] = useState(false);
  const [habitFilter, setHabitFilter] = useState<'Good' | 'Bad' | 'Archived'>('Good');
  const [isRemindersEnabled, setIsRemindersEnabled] = useState(true);
  const [isTimerAlertEnabled, setIsTimerAlertEnabled] = useState(true);
  const [selectedAlertSound, setSelectedAlertSound] = useState('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
  const [reminderTime, setReminderTime] = useState('08:00');
  const [showCompletionModal, setShowCompletionModal] = useState<{ 
    title: string, 
    duration: number,
    habitId?: string,
    timerId?: string,
    color?: string,
    icon?: any
  } | null>(null);
  const [isUserPopupOpen, setIsUserPopupOpen] = useState(false);
  const [isBottomNavMoreOpen, setIsBottomNavMoreOpen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');
  const [googleAccessToken, setGoogleAccessToken] = useState<string | null>(localStorage.getItem('google_access_token'));
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [countdowns, setCountdowns] = useState<Countdown[]>([]);
  const [isAddCountdownModalOpen, setIsAddCountdownModalOpen] = useState(false);
  const [countdownToEdit, setCountdownToEdit] = useState<Countdown | null>(null);
  const [timers, setTimers] = useState<TimerType[]>([]);
  const [isAddTimerModalOpen, setIsAddTimerModalOpen] = useState(false);
  const [timerToEdit, setTimerToEdit] = useState<TimerType | null>(null);
  const [activeSession, setActiveSession] = useState<{ 
    habitId?: string, 
    timerId?: string, 
    title: string, 
    remaining: number, 
    isActive: boolean, 
    duration: number,
    color?: string,
    icon?: any,
    startTime?: number
  } | null>(null);

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const [notifications, setNotifications] = useState<{
    id: string;
    title: string;
    message: string;
    time: Date;
    read: boolean;
    type: 'reminder' | 'milestone' | 'system';
  }[]>([]);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const lastReminderCheck = useRef<string>('');

  const [activeId, setActiveId] = useState<string | null>(null);

  // Audio Unlocking Logic
  useEffect(() => {
    // Set Document Title and Favicon
    document.title = "Habio";
    
    const setFavicon = () => {
      const link = document.querySelector("link[rel*='icon']") || document.createElement('link');
      (link as any).type = 'image/svg+xml';
      (link as any).rel = 'icon';
      (link as any).href = `data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0iIzdkOGY1ZiIgc3Ryb2tlPSIjN2Q4ZjVmIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PHBvbHlnb24gcG9pbnRzPSIxMyAyIDMgMTQgMTIgMTQgMTEgMjIgMjEgMTAgMTIgMTAgMTMgMiI+PC9wb2x5Z29uPjwvc3ZnPg==`;
      document.getElementsByTagName('head')[0].appendChild(link);
    };
    setFavicon();

    const unlockAudio = () => {
      // Play a silent sound to unlock audio context
      const silentAudio = new Audio('data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQQAAAAAAA==');
      silentAudio.play().then(() => {
        console.log("Audio context unlocked");
        window.removeEventListener('click', unlockAudio);
        window.removeEventListener('keydown', unlockAudio);
        window.removeEventListener('touchstart', unlockAudio);
      }).catch(() => {
        // Still locked, will try again on next interaction
      });
    };

    window.addEventListener('click', unlockAudio);
    window.addEventListener('keydown', unlockAudio);
    window.addEventListener('touchstart', unlockAudio);

    return () => {
      window.removeEventListener('click', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
      window.removeEventListener('touchstart', unlockAudio);
    };
  }, []);

  const playNotificationSound = useCallback(() => {
    if (isTimerAlertEnabled) {
      const audio = new Audio(selectedAlertSound);
      audio.play().catch(e => {
        if (e.name === 'NotAllowedError') return;
        console.error("Error playing sound:", e);
      });
    }
  }, [isTimerAlertEnabled, selectedAlertSound]);

  // Reminder Check Effect
  useEffect(() => {
    if (!isRemindersEnabled || !habitsList.length) return;

    const checkReminders = () => {
      const now = new Date();
      const currentTimeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      
      // Only check once per minute
      if (currentTimeStr === lastReminderCheck.current) return;
      lastReminderCheck.current = currentTimeStr;

      habitsList.forEach(habit => {
        if (!habit.reminderFrequency || !habit.reminderTime || habit.isArchived) return;

        let shouldNotify = false;
        if (habit.reminderTime === currentTimeStr) {
          if (habit.reminderFrequency === 'daily') {
            shouldNotify = true;
          } else if (habit.reminderFrequency === 'weekly' && now.getDay() === habit.reminderDayOfWeek) {
            shouldNotify = true;
          } else if (habit.reminderFrequency === 'monthly' && now.getDate() === habit.reminderDayOfMonth) {
            shouldNotify = true;
          }
        }

        if (shouldNotify) {
          const newNotification = {
            id: Math.random().toString(36).substr(2, 9),
            title: 'Habit Reminder',
            message: `Time for your habit: ${habit.name}`,
            time: new Date(),
            read: false,
            type: 'reminder' as const
          };
          setNotifications(prev => [newNotification, ...prev]);
          playNotificationSound();
        }
      });
    };

    const interval = setInterval(checkReminders, 10000); // Check every 10 seconds
    return () => clearInterval(interval);
  }, [isRemindersEnabled, habitsList, playNotificationSound]);

  const handleConnectGoogleSheets = async () => {
    const provider = new GoogleAuthProvider();
    provider.addScope('https://www.googleapis.com/auth/spreadsheets');
    try {
      const result = await signInWithPopup(auth, provider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      if (credential?.accessToken) {
        setGoogleAccessToken(credential.accessToken);
        localStorage.setItem('google_access_token', credential.accessToken);
      }
    } catch (error) {
      console.error("Error connecting Google Sheets:", error);
    }
  };

  const handleDisconnectGoogleSheets = () => {
    setGoogleAccessToken(null);
    localStorage.removeItem('google_access_token');
  };

  const handleFirestoreError = (error: unknown, operationType: OperationType, path: string | null) => {
    const errInfo: FirestoreErrorInfo = {
      error: error instanceof Error ? error.message : String(error),
      authInfo: {
        userId: auth.currentUser?.uid,
        email: auth.currentUser?.email,
        emailVerified: auth.currentUser?.emailVerified,
        isAnonymous: auth.currentUser?.isAnonymous,
        tenantId: auth.currentUser?.tenantId,
        providerInfo: auth.currentUser?.providerData.map(provider => ({
          providerId: provider.providerId,
          displayName: provider.displayName,
          email: provider.email,
          photoUrl: provider.photoURL
        })) || []
      },
      operationType,
      path
    }
    console.error('Firestore Error: ', JSON.stringify(errInfo));
    throw new Error(JSON.stringify(errInfo));
  };

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const activeId = active.id.toString();
      const overId = over.id.toString();
      
      const activeHabit = habitsList.find(h => h.id === activeId);
      const overHabit = habitsList.find(h => h.id === overId);
      
      if (!activeHabit || !overHabit || activeHabit.type !== overHabit.type) return;

      const typeHabits = habitsList.filter(h => h.type === activeHabit.type && !h.isArchived)
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      
      const oldIndex = typeHabits.findIndex((h) => h.id === activeId);
      const newIndex = typeHabits.findIndex((h) => h.id === overId);

      const reorderedTypeHabits = arrayMove(typeHabits, oldIndex, newIndex);
      
      // Update local state immediately for responsiveness
      const updatedHabitsList = habitsList.map(h => {
        const reorderedIndex = reorderedTypeHabits.findIndex((rh: Habit) => rh.id === h.id);
        if (reorderedIndex !== -1) {
          return { ...h, order: reorderedIndex };
        }
        return h;
      });
      setHabitsList(updatedHabitsList);

      // Update order in Firestore
      if (user) {
        const updates = reorderedTypeHabits.map((habit: Habit, index: number) => {
          const { icon, ...saveableHabit } = habit;
          const finalHabit: any = { 
            ...saveableHabit, 
            order: index,
            iconName: Object.keys(iconMap).find(key => iconMap[key] === habit.icon) || 'Activity'
          };
          // Remove undefined fields for Firestore
          Object.keys(finalHabit).forEach(key => finalHabit[key] === undefined && delete finalHabit[key]);
          
          return setDoc(doc(db, `users/${user.uid}/habits`, habit.id), finalHabit, { merge: true });
        });
        await Promise.all(updates);
      }
    }
  };

  useEffect(() => {
    // Apply theme to document
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setIsAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const playAlertSound = useCallback(() => {
    if (!isTimerAlertEnabled) return;
    const audio = new Audio(selectedAlertSound);
    audio.volume = 0.5;
    audio.play().catch(e => {
      if (e.name === 'NotAllowedError') return;
      console.error("Failed to play alert sound:", e);
    });
  }, [isTimerAlertEnabled, selectedAlertSound]);

  // Effect 1: The accurate interval timer
  useEffect(() => {
    if (!activeSession?.isActive || activeSession.remaining <= 0 || !activeSession.startTime) {
      return;
    }

    const startTime = activeSession.startTime;
    const duration = activeSession.duration;
    const endTime = startTime + duration * 1000;

    const interval = setInterval(() => {
      const now = Date.now();
      // Calculate remaining time based on absolute end time
      const newRemaining = Math.max(0, Math.ceil((endTime - now) / 1000));
      
      setActiveSession(prev => {
        if (!prev || !prev.isActive || (newRemaining === prev.remaining && newRemaining > 0)) return prev;
        // If we reached zero, also set isActive to false to trigger completion effect
        if (newRemaining === 0) {
          return { ...prev, remaining: 0, isActive: false };
        }
        return { ...prev, remaining: newRemaining };
      });
    }, 100);

    return () => clearInterval(interval);
  }, [activeSession?.isActive, activeSession?.startTime, activeSession?.duration, activeSession?.habitId, activeSession?.timerId]);

  // Effect 2: Handle session completion
  useEffect(() => {
    if (activeSession && activeSession.remaining === 0 && !activeSession.isActive && (activeSession.timerId || activeSession.habitId)) {
      playAlertSound();

      setShowCompletionModal({
        title: activeSession.title,
        duration: activeSession.duration,
        habitId: activeSession.habitId,
        timerId: activeSession.timerId,
        color: activeSession.color,
        icon: activeSession.icon
      });

      const { timerId, habitId } = activeSession;

      if (timerId && user) {
        updateDoc(doc(db, `users/${user.uid}/timers`, timerId), {
          remaining: 0,
          isRunning: false
        }).catch(e => console.error("Failed to sync finished timer:", e));
      } else if (habitId && user) {
        updateDoc(doc(db, `users/${user.uid}/habits`, habitId), {
          timerRemaining: 0
        }).catch(e => console.error("Failed to sync finished habit timer:", e));
      }

      if (habitId) {
        toggleHabit(habitId);
      }
      
      // Clear the session after a short delay to allow the modal to show
      const timeout = setTimeout(() => {
        setActiveSession(null);
      }, 100);
      return () => clearTimeout(timeout);
    }
  }, [activeSession?.remaining, activeSession?.isActive, user, playAlertSound]);

  useEffect(() => {
    async function testConnection() {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
      } catch (error) {
        if (error instanceof Error && error.message.includes('the client is offline')) {
          console.error("Please check your Firebase configuration. ");
        }
      }
    }
    testConnection();
  }, []);

  useEffect(() => {
    if (!user) return;

    const habitsQuery = query(collection(db, `users/${user.uid}/habits`));
    const unsubscribeHabits = onSnapshot(habitsQuery, (snapshot) => {
      const habitsData = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          ...data,
          id: doc.id,
          icon: iconMap[data.iconName] || Activity
        } as Habit;
      });
      setHabitsList(habitsData);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `users/${user.uid}/habits`);
    });

    const logsQuery = query(collection(db, `users/${user.uid}/logs`));
    const unsubscribeLogs = onSnapshot(logsQuery, (snapshot) => {
      const logsData = snapshot.docs.map(doc => ({
        ...doc.data(),
        id: doc.id
      }));
      setHabitLogs(logsData);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `users/${user.uid}/logs`);
    });

    const countdownsQuery = query(collection(db, `users/${user.uid}/countdowns`), orderBy('createdAt', 'desc'));
    const unsubscribeCountdowns = onSnapshot(countdownsQuery, (snapshot) => {
      const countdownsData = snapshot.docs.map(doc => ({
        ...doc.data(),
        id: doc.id
      } as Countdown));
      setCountdowns(countdownsData);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `users/${user.uid}/countdowns`);
    });

    const timersQuery = query(collection(db, `users/${user.uid}/timers`), orderBy('createdAt', 'desc'));
    const unsubscribeTimers = onSnapshot(timersQuery, (snapshot) => {
      const timersData = snapshot.docs.map(doc => ({
        ...doc.data(),
        id: doc.id
      } as TimerType));
      setTimers(timersData);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `users/${user.uid}/timers`);
    });

    const userDocRef = doc(db, 'users', user.uid);
    const unsubscribeUser = onSnapshot(userDocRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setHasSeenWelcome(data.hasSeenWelcome ?? false);
        if (data.settings) {
          if (data.settings.isRemindersEnabled !== undefined) setIsRemindersEnabled(data.settings.isRemindersEnabled);
          if (data.settings.isTimerAlertEnabled !== undefined) setIsTimerAlertEnabled(data.settings.isTimerAlertEnabled);
          if (data.settings.selectedAlertSound !== undefined) setSelectedAlertSound(data.settings.selectedAlertSound);
          if (data.settings.reminderTime !== undefined) setReminderTime(data.settings.reminderTime);
          if (data.settings.theme !== undefined) setTheme(data.settings.theme);
        }
      } else {
        setHasSeenWelcome(false);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `users/${user.uid}`);
    });

    const messagesQuery = query(collection(db, `users/${user.uid}/messages`), orderBy('createdAt', 'asc'));
    const unsubscribeMessages = onSnapshot(messagesQuery, (snapshot) => {
      if (snapshot.empty) {
        setMessages([
          {
            id: '1',
            role: 'assistant',
            content: "Welcome to Habio. I'm your mindful guide, here to help you refine your journey. How can I support your consistency today?"
          }
        ]);
      } else {
        const messagesData = snapshot.docs.map(doc => ({
          ...doc.data(),
          id: doc.id
        } as Message));
        setMessages(messagesData);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `users/${user.uid}/messages`);
    });

    return () => {
      unsubscribeHabits();
      unsubscribeLogs();
      unsubscribeCountdowns();
      unsubscribeTimers();
      unsubscribeUser();
      unsubscribeMessages();
    };
  }, [user]);

  // Persist settings changes
  useEffect(() => {
    if (!user) return;
    
    const updateSettings = async () => {
      try {
        await setDoc(doc(db, 'users', user.uid), {
          uid: user.uid,
          email: user.email,
          settings: {
            isRemindersEnabled,
            isTimerAlertEnabled,
            selectedAlertSound,
            reminderTime,
            theme
          }
        }, { merge: true });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}`);
      }
    };

    const timeoutId = setTimeout(updateSettings, 1000);
    return () => clearTimeout(timeoutId);
  }, [user, isRemindersEnabled, isTimerAlertEnabled, selectedAlertSound, reminderTime, theme]);

  const getHabitProgressForPeriod = (habitId: string, days: number = 7) => {
    const periodLogs = habitLogs.filter(log => {
      if (log.habitId !== habitId) return false;
      const [year, month, day] = log.date.split('-').map(Number);
      const logDate = new Date(year, month - 1, day);
      const diffTime = Math.abs(todayRef.current.getTime() - logDate.getTime());
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
      return diffDays < days;
    });
    return Math.round((periodLogs.length / days) * 100);
  };

  const calculateStreak = useCallback((habitId: string) => {
    const sortedLogs = habitLogs
      .filter(log => log.habitId === habitId)
      .sort((a, b) => b.date.localeCompare(a.date));

    if (sortedLogs.length === 0) return 0;

    let streak = 0;
    
    // Check if completed today or yesterday to continue streak
    const latestLogDateStr = sortedLogs[0].date;
    const todayStr = getLocalDateString(todayRef.current);
    
    const yesterday = new Date(todayRef.current);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = getLocalDateString(yesterday);

    if (latestLogDateStr !== todayStr && latestLogDateStr !== yesterdayStr) {
      return 0;
    }

    let currentCheckDate = latestLogDateStr === todayStr ? new Date(todayRef.current) : yesterday;
    
    for (const log of sortedLogs) {
      const logDateStr = log.date;
      const expectedDateStr = getLocalDateString(currentCheckDate);
      
      if (logDateStr === expectedDateStr) {
        streak++;
        currentCheckDate.setDate(currentCheckDate.getDate() - 1);
      } else {
        break;
      }
    }

    return streak;
  }, [habitLogs]);

  const rituals = useMemo(() => habitsList
    .filter(h => h.type === 'ritual' && !h.isArchived)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0)), [habitsList]);

  const patterns = useMemo(() => habitsList
    .filter(h => h.type === 'pattern' && !h.isArchived)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0)), [habitsList]);
  
  const selectedDateStr = useMemo(() => getLocalDateString(selectedDate), [selectedDate]);

  const completedRitualsCount = useMemo(() => 
    rituals.filter(h => habitLogs.some(log => log.habitId === h.id && log.date === selectedDateStr)).length,
    [rituals, habitLogs, selectedDateStr]
  );

  const completedPatternsCount = useMemo(() => 
    patterns.filter(h => habitLogs.some(log => log.habitId === h.id && log.date === selectedDateStr)).length,
    [patterns, habitLogs, selectedDateStr]
  );

  const getHabitProgress = useCallback((habitId: string) => {
    const completedOnSelectedDate = habitLogs.some(log => log.habitId === habitId && log.date === selectedDateStr);
    return completedOnSelectedDate ? 100 : 0;
  }, [habitLogs, selectedDateStr]);

  const perfectDayStreak = useMemo(() => {
    if (rituals.length === 0) return 0;
    
    let streak = 0;
    const checkDate = new Date(todayRef.current);
    const todayStr = getLocalDateString(todayRef.current);
    let foundBreak = false;
    let iterations = 0;

    while (!foundBreak && iterations < 365) {
      iterations++;
      const dateStr = getLocalDateString(checkDate);
      const logsForDay = habitLogs.filter(log => log.date === dateStr);
      
      const allRitualsCompleted = rituals.every(r => 
        logsForDay.some(log => log.habitId === r.id)
      );
      
      if (allRitualsCompleted) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        if (dateStr === todayStr) {
          checkDate.setDate(checkDate.getDate() - 1);
        } else {
          foundBreak = true;
        }
      }
    }
    return streak;
  }, [rituals, habitLogs]);

  const overallStreak = perfectDayStreak;

  const goodHabitProgress = useMemo(() => rituals.length > 0 
    ? Math.round(rituals.reduce((acc, h) => acc + getHabitProgress(h.id), 0) / rituals.length)
    : 0, [rituals, getHabitProgress]);
    
  const badHabitRelease = useMemo(() => patterns.length > 0
    ? Math.round(patterns.reduce((acc, h) => acc + getHabitProgress(h.id), 0) / patterns.length)
    : 0, [patterns, getHabitProgress]);
  const badHabitPercentage = 100 - badHabitRelease;

  const isGoodDominant = goodHabitProgress > 50;
  const isBadDominant = !isGoodDominant && badHabitPercentage > 50;

  const progressColor = isGoodDominant ? "text-primary" : (isBadDominant ? "text-secondary" : "text-on-surface-variant");
  const progressValue = isGoodDominant ? goodHabitProgress : (isBadDominant ? badHabitPercentage : 50);

  const currentBadge = useMemo(() => {
    if (overallStreak >= 100) return { name: 'Zen Master', icon: Brain, color: 'text-primary', level: 'MASTER', next: null, target: 100 };
    if (overallStreak >= 40) return { name: 'Ritual Devotee', icon: Moon, color: 'text-primary', level: 'ELITE', next: 100, target: 40 };
    if (overallStreak >= 10) return { name: 'Stillness Master', icon: Wind, color: 'text-secondary', level: 'PRO', next: 40, target: 10 };
    if (habitLogs.length > 0) return { name: 'First Step', icon: Sprout, color: 'text-primary', level: 'NOVICE', next: 10, target: 1 };
    return { name: 'Beginner', icon: Activity, color: 'text-on-surface-variant', level: 'NEW', next: 1, target: 0 };
  }, [overallStreak, habitLogs.length]);

  const [isStreakTooltipOpen, setIsStreakTooltipOpen] = useState(false);
  const [isAchievementsModalOpen, setIsAchievementsModalOpen] = useState(false);

  const [rightSidebarWidth, setRightSidebarWidth] = useState(320);
  const [isResizing, setIsResizing] = useState(false);

  const startResizing = useCallback((e: React.MouseEvent) => {
    setIsResizing(true);
    e.preventDefault();
  }, []);

  const stopResizing = useCallback(() => {
    setIsResizing(false);
  }, []);

  const resize = useCallback((e: MouseEvent) => {
    if (isResizing) {
      const newWidth = window.innerWidth - e.clientX;
      if (newWidth > 240 && newWidth < 600) {
        setRightSidebarWidth(newWidth);
      }
    }
  }, [isResizing]);

  useEffect(() => {
    if (isResizing) {
      window.addEventListener('mousemove', resize);
      window.addEventListener('mouseup', stopResizing);
    } else {
      window.removeEventListener('mousemove', resize);
      window.removeEventListener('mouseup', stopResizing);
    }
    return () => {
      window.removeEventListener('mousemove', resize);
      window.removeEventListener('mouseup', stopResizing);
    };
  }, [isResizing, resize, stopResizing]);

  const scrollRef = useRef<HTMLDivElement>(null);
  const chipsRef = useRef<HTMLDivElement>(null);
  const [isDraggingChips, setIsDraggingChips] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);

  const handleChipsMouseDown = (e: React.MouseEvent) => {
    if (!chipsRef.current) return;
    setIsDraggingChips(true);
    setStartX(e.pageX - chipsRef.current.offsetLeft);
    setScrollLeft(chipsRef.current.scrollLeft);
  };

  const handleChipsMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingChips || !chipsRef.current) return;
    e.preventDefault();
    const x = e.pageX - chipsRef.current.offsetLeft;
    const walk = (x - startX) * 2;
    chipsRef.current.scrollLeft = scrollLeft - walk;
  };

  const scrollChips = (direction: 'left' | 'right') => {
    if (chipsRef.current) {
      chipsRef.current.scrollBy({
        left: direction === 'left' ? -200 : 200,
        behavior: 'smooth'
      });
    }
  };
  const recognitionRef = useRef<any>(null);

  const toggleRecording = async () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      setMessages(prev => [...prev, {
        id: Math.random().toString(36).substr(2, 9),
        role: 'assistant',
        content: "I'm sorry, but your browser doesn't support voice input. Please try using a modern browser like Chrome or Edge."
      }]);
      return;
    }

    if (isRecording) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsRecording(false);
      return;
    }

    try {
      // Prime the microphone to ensure permissions are requested
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      // Stop the stream immediately after priming
      stream.getTracks().forEach(track => track.stop());
      
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsRecording(true);
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setChatInput(prev => prev + (prev ? ' ' : '') + transcript);
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsRecording(false);
        
        let errorMessage = "I couldn't hear you clearly. Could you try again?";
        if (event.error === 'not-allowed') {
          errorMessage = "I couldn't access your microphone. Please ensure you've granted permission in your browser settings. If you're in the preview window, try opening the app in a new tab.";
        } else if (event.error === 'no-speech') {
          errorMessage = "I didn't hear anything. Please try speaking again.";
        }

        setMessages(prev => [...prev, {
          id: Math.random().toString(36).substr(2, 9),
          role: 'assistant',
          content: errorMessage
        }]);
      };

      recognition.onend = () => {
        setIsRecording(false);
        recognitionRef.current = null;
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (e: any) {
      console.error("Failed to start recognition:", e);
      setIsRecording(false);
      
      let errorMessage = "Failed to start voice input.";
      if (e.name === 'NotAllowedError' || e.name === 'PermissionDeniedError' || e.message?.includes('Permission denied')) {
        errorMessage = "Microphone access was denied. Please ensure you've granted permission in your browser settings. \n\nTip: If you're using the AI Studio preview, you must open the app in a new tab to use the microphone.";
      }

      setMessages(prev => [...prev, {
        id: Math.random().toString(36).substr(2, 9),
        role: 'assistant',
        content: errorMessage
      }]);
    }
  };

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    const isAtBottom = scrollHeight - scrollTop - clientHeight < 50;
    setShowScrollBottom(!isAtBottom);
  };

  const scrollToBottom = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  };

  useLayoutEffect(() => {
    const scrollToBottom = () => {
      if (scrollRef.current) {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
      }
    };
    
    scrollToBottom();
    
    const timeoutId = setTimeout(scrollToBottom, 100);
    return () => clearTimeout(timeoutId);
  }, [messages, isTyping, rightSidebarWidth]);

  // Initial scroll on mount
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (scrollRef.current) {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
      }
    }, 500);
    return () => clearTimeout(timeoutId);
  }, []);

  const toggleHabit = useCallback(async (habitId: string) => {
    if (!user) return;
    const dateStr = getLocalDateString(selectedDate);
    const logId = `${habitId}_${dateStr}`;
    const existingLog = habitLogs.find(log => log.habitId === habitId && log.date === dateStr);

    try {
      if (existingLog) {
        await deleteDoc(doc(db, `users/${user.uid}/logs`, existingLog.id || logId));
      } else {
        await setDoc(doc(db, `users/${user.uid}/logs`, logId), {
          id: logId,
          habitId,
          userId: user.uid,
          date: dateStr,
          timestamp: serverTimestamp()
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}/logs/${logId}`);
    }
  }, [user, selectedDate, habitLogs]);

  const handleAddHabit = async (newHabit: Habit) => {
    if (!user) {
      console.error("Cannot add habit: No user logged in.");
      return;
    }
    
    console.log("Adding/Updating habit:", newHabit.name);
    
    const habitData = {
      ...newHabit,
      userId: user.uid,
      iconName: Object.keys(iconMap).find(key => iconMap[key] === newHabit.icon) || 'Activity',
      createdAt: serverTimestamp(),
      order: habitsList.filter(h => h.type === newHabit.type).length
    };
    // Remove the icon function component before saving to Firestore
    const { icon, ...saveableHabit } = habitData;
    
    // Remove undefined fields for Firestore
    const finalHabit: any = { ...saveableHabit };
    Object.keys(finalHabit).forEach(key => finalHabit[key] === undefined && delete finalHabit[key]);
    
    try {
      await setDoc(doc(db, `users/${user.uid}/habits`, newHabit.id), finalHabit);
      console.log("Habit saved successfully!");
    } catch (error) {
      console.error("Error saving habit:", error);
      handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}/habits/${newHabit.id}`);
    }
    setHabitToEdit(null);
  };

  const handleAddCountdown = async (newCountdown: Omit<Countdown, 'id'>) => {
    if (!user) return;
    const countdownData: Record<string, any> = {
      title: newCountdown.title.trim().slice(0, 100),
      targetDate: newCountdown.targetDate.slice(0, 40),
      startDate: (newCountdown.startDate || new Date().toISOString()).slice(0, 40),
      note: (newCountdown.note || '').trim().slice(0, 300),
      color: (newCountdown.color || '#7d8f5f').slice(0, 30),
      isPinned: Boolean(newCountdown.isPinned),
      userId: user.uid,
      createdAt: serverTimestamp()
    };

    try {
      await addDoc(collection(db, `users/${user.uid}/countdowns`), countdownData);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `users/${user.uid}/countdowns`);
    }
  };

  const handleDeleteCountdown = async (id: string) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, `users/${user.uid}/countdowns`, id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `users/${user.uid}/countdowns/${id}`);
    }
  };

  const handleUpdateCountdown = async (updatedCountdown: Countdown) => {
    if (!user) return;
    const { id } = updatedCountdown;
    const finalCountdown: Record<string, any> = {
      title: updatedCountdown.title.trim().slice(0, 100),
      targetDate: updatedCountdown.targetDate.slice(0, 40),
      note: (updatedCountdown.note || '').trim().slice(0, 300),
      color: (updatedCountdown.color || '#7d8f5f').slice(0, 30),
      isPinned: Boolean(updatedCountdown.isPinned),
      userId: user.uid,
    };
    if (updatedCountdown.startDate) {
      finalCountdown.startDate = updatedCountdown.startDate.slice(0, 40);
    }

    try {
      await setDoc(doc(db, `users/${user.uid}/countdowns`, id), finalCountdown, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}/countdowns/${id}`);
    }
  };

  const handleEditCountdown = (countdown: Countdown) => {
    setCountdownToEdit(countdown);
    setIsAddCountdownModalOpen(true);
  };

  const handleAddTimer = async (newTimer: Omit<TimerType, 'id'>) => {
    if (!user) return;
    const timerData = {
      ...newTimer,
      userId: user.uid,
      createdAt: serverTimestamp()
    };
    
    // Remove undefined fields for Firestore
    const finalTimer: any = { ...timerData };
    Object.keys(finalTimer).forEach(key => finalTimer[key] === undefined && delete finalTimer[key]);
    
    try {
      await addDoc(collection(db, `users/${user.uid}/timers`), finalTimer);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `users/${user.uid}/timers`);
    }
  };

  const handleDeleteTimer = async (id: string) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, `users/${user.uid}/timers`, id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `users/${user.uid}/timers/${id}`);
    }
  };

  const handleUpdateTimer = async (updatedTimer: TimerType) => {
    if (!user) return;
    const { id, ...timerData } = updatedTimer;
    
    // Remove undefined fields for Firestore
    const finalTimer: any = { ...timerData };
    Object.keys(finalTimer).forEach(key => finalTimer[key] === undefined && delete finalTimer[key]);
    
    try {
      await setDoc(doc(db, `users/${user.uid}/timers`, id), finalTimer, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}/timers/${id}`);
    }
  };

  const handleToggleTimerActive = async () => {
    if (!activeSession) return;
    const newIsActive = !activeSession.isActive;
    
    setActiveSession(prev => {
      if (!prev) return null;
      if (newIsActive) {
        const elapsed = prev.duration - prev.remaining;
        return { ...prev, isActive: newIsActive, startTime: Date.now() - elapsed * 1000 };
      }
      return { ...prev, isActive: newIsActive };
    });

    if (!newIsActive && activeSession.timerId && user) {
      try {
        await updateDoc(doc(db, `users/${user.uid}/timers`, activeSession.timerId), {
          remaining: activeSession.remaining,
          isRunning: false
        });
      } catch (error) {
        console.error("Failed to sync timer on pause:", error);
      }
    } else if (!newIsActive && activeSession.habitId && user) {
      try {
        await updateDoc(doc(db, `users/${user.uid}/habits`, activeSession.habitId), {
          timerRemaining: activeSession.remaining
        });
      } catch (error) {
        console.error("Failed to sync habit timer on pause:", error);
      }
    }
  };

  const handleResetActiveSession = async () => {
    if (!activeSession) return;
    
    setActiveSession(prev => prev ? { ...prev, remaining: prev.duration, isActive: false } : null);

    if (activeSession.timerId && user) {
      try {
        await updateDoc(doc(db, `users/${user.uid}/timers`, activeSession.timerId), {
          remaining: activeSession.duration,
          isRunning: false
        });
      } catch (error) {
        console.error("Failed to reset timer in Firestore:", error);
      }
    } else if (activeSession.habitId && user) {
      try {
        await updateDoc(doc(db, `users/${user.uid}/habits`, activeSession.habitId), {
          timerRemaining: activeSession.duration
        });
      } catch (error) {
        console.error("Failed to reset habit timer in Firestore:", error);
      }
    }
  };

  const handleCloseActiveSession = async () => {
    if (!activeSession) return;

    if (activeSession.timerId && user) {
      try {
        await updateDoc(doc(db, `users/${user.uid}/timers`, activeSession.timerId), {
          remaining: activeSession.remaining,
          isRunning: false
        });
      } catch (error) {
        console.error("Failed to sync timer on close:", error);
      }
    } else if (activeSession.habitId && user) {
      try {
        await updateDoc(doc(db, `users/${user.uid}/habits`, activeSession.habitId), {
          timerRemaining: activeSession.remaining
        });
      } catch (error) {
        console.error("Failed to sync habit timer on close:", error);
      }
    }
    
    setActiveSession(null);
  };

  const handleDeleteHabit = async (id: string) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, `users/${user.uid}/habits`, id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `users/${user.uid}/habits/${id}`);
    }
  };

  const handleArchiveHabit = async (id: string) => {
    if (!user) return;
    await setDoc(doc(db, `users/${user.uid}/habits`, id), { isArchived: true }, { merge: true });
  };

  const handleEditHabit = (habit: Habit) => {
    setHabitToEdit(habit);
    setIsAddHabitModalOpen(true);
  };

  const handleEditTimer = (timer: TimerType) => {
    setTimerToEdit(timer);
    setIsAddTimerModalOpen(true);
  };

  const handleClearChat = async () => {
    if (!user) return;
    try {
      const messagesRef = collection(db, `users/${user.uid}/messages`);
      const snapshot = await getDocs(messagesRef);
      const batch = writeBatch(db);
      snapshot.docs.forEach((doc) => {
        batch.delete(doc.ref);
      });
      await batch.commit();
      setMessages([]);
    } catch (error) {
      console.error("Error clearing chat:", error);
    }
  };

  const handleSendMessage = async () => {
    const input = chatInput.trim();
    if (!input || !user) return;

    const userMessageId = Date.now().toString();
    const userMessage: any = {
      id: userMessageId,
      role: 'user',
      content: input,
      createdAt: serverTimestamp()
    };

    setChatInput('');
    setIsTyping(true);

    try {
      // Save user message to Firestore
      await setDoc(doc(db, `users/${user.uid}/messages`, userMessageId), userMessage);

      // Prepare context about user's habits and progress
      const habitsContext = habitsList.map(h => {
        const streak = calculateStreak(h.id);
        const progress = getHabitProgress(h.id);
        return `- ${h.name} (${h.type}): ${streak} day streak, ${progress}% progress today. ID: ${h.id}`;
      }).join('\n');

      const addHabitTool: any = {
        name: "addHabit",
        description: "Add a new habit (ritual or pattern) to the user's dashboard.",
        parameters: {
          type: "OBJECT",
          properties: {
            name: { type: "STRING", description: "The name of the habit (e.g., 'Morning Meditation')" },
            type: { type: "STRING", enum: ["ritual", "pattern"], description: "Whether it's a good habit (ritual) or a bad habit (pattern)" },
            subtitle: { type: "STRING", description: "A short descriptive subtitle or intention" },
            timerDuration: { type: "NUMBER", description: "Optional timer duration in seconds (e.g., 1800 for 30 minutes)" },
            iconName: { type: "STRING", description: "The name of the icon to use (e.g., 'Activity', 'Heart', 'Brain', 'Sprout', 'Wind', 'Moon', 'Sun', 'Droplets', 'Zap', 'Flame', 'Cloud', 'Coffee', 'Trophy', 'Star', 'Dumbbell', 'Bike', 'Timer', 'GlassWater', 'Briefcase', 'Laptop', 'PenTool', 'CheckSquare', 'Music', 'Smile', 'CloudRain', 'Anchor', 'Users', 'MessageCircle', 'Camera', 'Gift', 'Apple', 'Utensils', 'Home', 'Car', 'Plane', 'DollarSign', 'ShoppingBag', 'Code', 'Bath', 'Bed', 'Brush', 'ChefHat', 'Dna', 'Eye', 'Fish', 'Gamepad2', 'GraduationCap', 'Hammer', 'Key', 'Languages', 'Library', 'Lightbulb', 'Lock', 'Mail', 'Microscope', 'Mountain', 'Palette', 'Phone', 'Pill', 'Scissors', 'Shield', 'Shirt', 'Speaker', 'Stethoscope', 'Target', 'Tent', 'Ticket', 'Tv', 'Umbrella', 'Video', 'Wallet', 'Watch', 'Wrench')" }
          },
          required: ["name", "type"]
        }
      };

      const toggleHabitTool: any = {
        name: "toggleHabit",
        description: "Mark a habit as completed or uncompleted for today.",
        parameters: {
          type: "OBJECT",
          properties: {
            habitId: { type: "STRING", description: "The unique ID of the habit to toggle" }
          },
          required: ["habitId"]
        }
      };

      const deleteHabitTool: any = {
        name: "deleteHabit",
        description: "Remove a habit from the user's dashboard.",
        parameters: {
          type: "OBJECT",
          properties: {
            habitId: { type: "STRING", description: "The unique ID of the habit to delete" }
          },
          required: ["habitId"]
        }
      };

      const createGoogleSheetReportTool: any = {
        name: "createGoogleSheetReport",
        description: "Create a Google Sheet report of the user's habits and streaks. Use this when the user asks for a report, export, or spreadsheet of their habits.",
        parameters: {
          type: "OBJECT",
          properties: {
            reportTitle: { type: "STRING", description: "The title of the report (e.g., 'Habio Progress Report - April 2026')" }
          },
          required: ["reportTitle"]
        }
      };

      const systemInstruction = `You are "Habio AI", a sophisticated, empathetic, and data-driven habit tracking assistant. 
Your goal is to help users build positive rituals and break negative patterns.
Personality: ${aiPersonality}. 
Response Style: ${aiResponseLength}.
${isProactiveEnabled ? 'Proactive Advice: Enabled. Suggest rituals in morning, reflections in evening, and atomic steps for missed habits.' : 'Proactive Advice: Disabled. Only respond to direct queries.'}

You have tools to manage the user's habits and create reports. If a user asks to add, complete, or remove a habit, use the appropriate tool.
If a user asks for a report or to export their data to Google Sheets, use the createGoogleSheetReport tool.
When adding a habit, try to pick a relevant icon from the list provided in the tool description.

User's current habits and status:
${habitsContext || "No habits tracked yet."}

Today is ${new Date().toLocaleDateString()}.
Current time is ${new Date().toLocaleTimeString()}.

Rules:
1. ${aiResponseLength === 'Concise' ? 'Keep responses under 3 sentences.' : 'Provide detailed, structured responses.'}
2. Reference specific habits and streaks when relevant.
3. If the user is struggling, suggest small, actionable steps.
4. Maintain a ${aiPersonality.toLowerCase()} tone.
5. Do not use markdown headers or excessive bolding.
6. If you create a Google Sheet, mention that the link is available in the chat.`;

      // Convert messages to Gemini format (user/model)
      const history = messages
        .filter(m => m.id !== userMessageId)
        .map(m => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.content }]
        }));

      const callChatApi = async (contents: any, tools?: any) => {
        const isGeminiModel = aiModel.startsWith('gemini-') && !aiModel.includes('/');

        if (isGeminiModel) {
          console.log(`[Frontend] Calling Gemini API directly (Model: ${aiModel})`);
          
          // Robust key detection: Try baked-in Vite define, then runtime global process
          let apiKey = process.env.GEMINI_API_KEY;
          
          // Fallback to runtime global process if baked-in is empty or placeholder
          if (!apiKey || apiKey.length < 10 || apiKey.includes('YOUR_') || apiKey.includes('TODO')) {
            try {
              const runtimeKey = (window as any).process?.env?.GEMINI_API_KEY;
              if (runtimeKey && runtimeKey.length > 10 && !runtimeKey.includes('TODO')) {
                apiKey = runtimeKey;
              }
            } catch (e) {}
          }
          
          const isPlaceholder = !apiKey || apiKey.length < 10 || apiKey.includes('YOUR_') || apiKey.includes('TODO');
          
          if (isPlaceholder) {
            throw new Error("Gemini API key is not configured. If you are using the Free Tier, please go to the 'Secrets' tab (lock icon 🔒) and click 'Apply Changes' to activate your key.");
          }

          const ai = new GoogleGenAI({ apiKey });
          
          const config: any = {
            systemInstruction,
            tools: tools ? [{ functionDeclarations: tools }] : undefined
          };

          // Set thinkingLevel to MINIMAL for Gemini 3 Flash models to avoid "thought signature" errors
          // CRITICAL: ThinkingLevel.MINIMAL is NOT available for Pro models
          if (aiModel.includes('gemini-3') && aiModel.includes('flash')) {
            config.thinkingConfig = { thinkingLevel: ThinkingLevel.MINIMAL };
          }

          try {
            const response = await ai.models.generateContent({
              model: aiModel,
              contents,
              config
            });

            return {
              candidates: [{
                content: {
                  role: "model",
                  parts: response.candidates?.[0]?.content?.parts || []
                },
                finishReason: response.candidates?.[0]?.finishReason || "STOP"
              }]
            };
          } catch (err: any) {
            console.error("Gemini SDK Error:", err);
            if (err.message?.includes("API key not valid")) {
              throw new Error("The Gemini API key is invalid. If you are using the Free Tier, please click 'Apply Changes' in the Secrets tab to refresh it. If you provided your own key, please check it for typos.");
            }
            throw err;
          }
        }

        // Fallback to backend for OpenRouter/other models
        const apiUrl = 'api/chat';
        console.log(`[Frontend] Calling Backend API for OpenRouter: ${apiUrl} (Model: ${aiModel})`);
        
        const res = await fetch(apiUrl, {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify({
            contents,
            systemInstruction,
            tools: tools || undefined,
            model: aiModel
          })
        });
        
        const contentType = res.headers.get('content-type');
        if (contentType && contentType.includes('text/html')) {
          throw new Error("Server returned HTML instead of JSON. The API route might be blocked or incorrectly configured.");
        }

        if (!res.ok) {
          let errMessage = "Failed to connect to AI";
          try {
            const err = await res.json();
            errMessage = err.message || err.error || errMessage;
          } catch (e) {
            errMessage = `Server error (${res.status}): ${res.statusText}`;
          }
          throw new Error(errMessage);
        }
        
        return await res.json();
      };

      let response = await callChatApi(
        [
          ...history,
          { role: 'user', parts: [{ text: input }] }
        ],
        [addHabitTool, toggleHabitTool, deleteHabitTool]
      );

      // Handle function calls
      const candidate = response.candidates?.[0];
      const functionCalls = candidate?.content?.parts?.filter((p: any) => p.functionCall).map((p: any) => p.functionCall);

      if (functionCalls && functionCalls.length > 0) {
        const toolResults = [];
        for (const call of functionCalls) {
          if (call.name === "addHabit") {
            const { name, type, subtitle, iconName, timerDuration } = call.args as any;
            const newHabit: Habit = {
              id: Math.random().toString(36).substr(2, 9),
              name,
              type,
              subtitle: subtitle || "",
              color: type === 'ritual' ? 'bg-primary' : 'bg-secondary',
              textColor: type === 'ritual' ? 'text-primary' : 'text-secondary',
              icon: iconMap[iconName || (type === 'ritual' ? 'Sprout' : 'Wind')] || (type === 'ritual' ? Sprout : Wind),
              progress: 0,
              completed: false,
              isArchived: false,
              streak: 0,
              timerDuration: timerDuration || undefined
            };
            await handleAddHabit(newHabit);
            toolResults.push({ name: call.name, content: { success: true, message: `Habit "${name}" added successfully.` } });
          } else if (call.name === "toggleHabit") {
            const { habitId } = call.args as any;
            await toggleHabit(habitId);
            toolResults.push({ name: call.name, content: { success: true, message: `Habit toggled successfully.` } });
          } else if (call.name === "deleteHabit") {
            const { habitId } = call.args as any;
            await handleDeleteHabit(habitId);
            toolResults.push({ name: call.name, content: { success: true, message: `Habit deleted successfully.` } });
          } else if (call.name === "createGoogleSheetReport") {
            const { reportTitle } = call.args as any;
            if (!googleAccessToken) {
              toolResults.push({ 
                name: call.name, 
                content: { 
                  success: false, 
                  message: "Google Sheets is not connected. Please ask the user to connect it in Settings first." 
                } 
              });
            } else {
              try {
                // 1. Create Spreadsheet
                const createRes = await fetch('https://sheets.googleapis.com/v1/spreadsheets', {
                  method: 'POST',
                  headers: {
                    'Authorization': `Bearer ${googleAccessToken}`,
                    'Content-Type': 'application/json'
                  },
                  body: JSON.stringify({
                    properties: { title: reportTitle }
                  })
                });
                
                if (createRes.status === 401) {
                  handleDisconnectGoogleSheets();
                  throw new Error("Google session expired. Please reconnect in Settings.");
                }
                
                if (!createRes.ok) throw new Error("Failed to create spreadsheet");
                const sheetData = await createRes.json();
                const spreadsheetId = sheetData.spreadsheetId;
                const spreadsheetUrl = sheetData.spreadsheetUrl;

                // 2. Prepare Data
                const header = ["Habit Name", "Type", "Streak", "Status", "Last Updated"];
                const rows = habitsList.map(h => [
                  h.name, 
                  h.type, 
                  h.streak, 
                  h.completed ? "Completed" : "Pending",
                  new Date().toLocaleDateString()
                ]);

                // 3. Append Data
                const appendRes = await fetch(`https://sheets.googleapis.com/v1/spreadsheets/${spreadsheetId}/values/Sheet1!A1:append?valueInputOption=RAW`, {
                  method: 'POST',
                  headers: {
                    'Authorization': `Bearer ${googleAccessToken}`,
                    'Content-Type': 'application/json'
                  },
                  body: JSON.stringify({
                    values: [header, ...rows]
                  })
                });

                if (!appendRes.ok) throw new Error("Failed to append data to the sheet");

                toolResults.push({ 
                  name: call.name, 
                  content: { 
                    success: true, 
                    message: `Report created successfully. You can view it here: ${spreadsheetUrl}`,
                    link: spreadsheetUrl
                  } 
                });
              } catch (error: any) {
                console.error("Google Sheets Error:", error);
                toolResults.push({ 
                  name: call.name, 
                  content: { 
                    success: false, 
                    message: `Error creating report: ${error.message}` 
                  } 
                });
              }
            }
          }
        }

        // Get final response from model after tool execution
        response = await callChatApi(
          [
            ...history,
            { role: 'user', parts: [{ text: input }] },
            candidate.content,
            {
              role: 'user',
              parts: toolResults.map(res => ({
                functionResponse: {
                  name: res.name,
                  response: res.content
                }
              }))
            }
          ]
        );
      }

      const finalCandidate = response.candidates?.[0];
      const responseText = finalCandidate?.content?.parts?.find((p: any) => p.text)?.text;

      const assistantMessageId = (Date.now() + 1).toString();
      const assistantMessage: any = {
        id: assistantMessageId,
        role: 'assistant',
        content: responseText || "I've updated your dashboard. What else can I help you with?",
        createdAt: serverTimestamp()
      };

      // Save assistant message to Firestore
      await setDoc(doc(db, `users/${user.uid}/messages`, assistantMessageId), assistantMessage);
    } catch (error) {
      console.error("Gemini API Error:", error);
      const errorMessageId = (Date.now() + 1).toString();
      
      let errorText = "I'm having a bit of trouble connecting right now. Let's try again in a moment.";
      
      if (error instanceof Error) {
        if (error.message.includes("API key not valid")) {
          errorText = "It looks like the Gemini API key is invalid. Please double-check your key in Settings -> Secrets and make sure it's copied correctly from Google AI Studio.";
        } else {
          errorText = error.message;
        }
      }

      const errorMessage: any = {
        id: errorMessageId,
        role: 'assistant',
        content: errorText,
        createdAt: serverTimestamp()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  if (isAuthLoading) {
    return (
      <div className="flex items-center justify-center h-screen w-full bg-background">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="text-primary"
        >
          <Zap size={48} fill="currentColor" />
        </motion.div>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  const handleCompleteWelcome = async () => {
    if (user) {
      try {
        await setDoc(doc(db, 'users', user.uid), {
          hasSeenWelcome: true
        }, { merge: true });
        setHasSeenWelcome(true);
      } catch (error) {
        console.error("Error updating welcome status:", error);
      }
    } else {
      setHasSeenWelcome(true);
    }
  };

  if (hasSeenWelcome === null) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="text-primary"
        >
          <Sprout size={48} />
        </motion.div>
      </div>
    );
  }

  if (hasSeenWelcome === false) {
    return <WelcomeScreen onComplete={handleCompleteWelcome} />;
  }

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background text-on-surface font-sans selection:bg-primary selection:text-on-primary relative">
      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsMobileMenuOpen(false)}
            className="fixed inset-0 bg-background/80 backdrop-blur-sm z-[70] lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Left Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ 
          width: isSidebarCollapsed ? 88 : 256,
          x: isMobileMenuOpen ? 0 : (typeof window !== 'undefined' && window.innerWidth < 1024 ? -256 : 0)
        }}
        transition={{ type: "spring", damping: 25, stiffness: 200 }}
        className={cn(
          "flex-shrink-0 border-r border-outline-variant/40 bg-surface flex flex-col justify-between p-4 relative duration-300 z-[80] overflow-visible",
          "fixed inset-y-0 left-0 lg:relative lg:translate-x-0"
        )}
      >
        {/* Collapse Toggle Button - Hidden on Mobile */}
        <button
          onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
          className="hidden lg:flex absolute left-full -translate-x-1/2 top-6 w-6 h-6 rounded-full bg-surface border border-outline-variant/30 items-center justify-center text-on-surface-variant hover:text-primary hover:border-primary/50 transition-all z-[100] shadow-md cursor-pointer group"
          title={isSidebarCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
        >
          {isSidebarCollapsed ? (
            <ChevronRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
          ) : (
            <ChevronLeft size={14} className="group-hover:-translate-x-0.5 transition-transform" />
          )}
        </button>

        <div className="flex flex-col gap-8 overflow-hidden">
          <div className="flex flex-col gap-4">
            <div 
              onClick={() => {
                setActiveTab('Home');
                setIsMobileMenuOpen(false);
              }}
              className={cn(
                "flex items-center gap-3 px-0 mb-0 transition-all cursor-pointer",
                isSidebarCollapsed ? "lg:justify-center" : ""
              )}
            >
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary shrink-0">
                <Zap size={22} fill="currentColor" />
              </div>
              {(!isSidebarCollapsed || (typeof window !== 'undefined' && window.innerWidth < 1024)) && (
                <motion.h1 
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="text-on-surface text-xl font-headline font-normal leading-6 tracking-tight whitespace-nowrap"
                >
                  Habio
                </motion.h1>
              )}
            </div>
            
            <nav className="flex flex-col gap-1 mt-0.5">
              {[
                { name: 'Home', icon: Home },
                { name: 'Habits', icon: CheckCircle2 },
                { name: 'Countdown', icon: Hourglass },
                { name: 'Timer', icon: Timer },
                { name: 'Progress', icon: Activity },
                { name: 'Settings', icon: Settings },
              ].map((item) => (
                <button
                  key={item.name}
                  onClick={() => {
                    setActiveTab(item.name);
                    setIsMobileMenuOpen(false);
                  }}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-xl transition-all cursor-pointer group relative",
                    activeTab === item.name 
                      ? "bg-primary/10 text-primary" 
                      : "text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface",
                    isSidebarCollapsed && "lg:justify-center lg:px-0"
                  )}
                  title={isSidebarCollapsed ? item.name : ""}
                >
                  <item.icon size={20} className={cn("shrink-0", activeTab === item.name && "fill-current")} />
                  {(!isSidebarCollapsed || (typeof window !== 'undefined' && window.innerWidth < 1024)) && (
                    <motion.span 
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className={cn("text-sm whitespace-nowrap", activeTab === item.name ? "font-semibold" : "font-medium")}
                    >
                      {item.name}
                    </motion.span>
                  )}
                </button>
              ))}
            </nav>

            <button 
              onClick={() => {
                setIsAddHabitModalOpen(true);
                setIsMobileMenuOpen(false);
              }}
              className={cn(
                "mt-4 flex items-center justify-center gap-2 py-3 rounded-2xl bg-[#7d8f5f] text-on-primary font-bold text-sm shadow-lg shadow-[#7d8f5f]/20 hover:opacity-90 transition-all group overflow-hidden",
                isSidebarCollapsed ? "lg:w-10 lg:h-10 lg:p-0 lg:rounded-full lg:mx-auto" : "w-full"
              )}
              title={isSidebarCollapsed ? "New Habit" : ""}
            >
              <Plus size={18} className="group-hover:rotate-90 transition-transform duration-300 shrink-0" />
              {(!isSidebarCollapsed || (typeof window !== 'undefined' && window.innerWidth < 1024)) && <span className="whitespace-nowrap">New Habit</span>}
            </button>
          </div>
        </div>

        <div className={cn(
          "flex flex-col gap-2 relative transition-all",
          isSidebarCollapsed ? "items-center" : ""
        )}>
          <AnimatePresence>
            {isUserPopupOpen && (
              <>
                <div 
                  className="fixed inset-0 z-40" 
                  onClick={() => setIsUserPopupOpen(false)} 
                />
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 10 }}
                  className={cn(
                    "absolute bottom-full left-0 mb-4 bg-surface-container-low border border-outline-variant/10 rounded-[2rem] shadow-2xl z-50 overflow-hidden",
                    isSidebarCollapsed ? "w-64" : "w-full"
                  )}
                >
                  <div className="p-6 flex flex-col gap-4">
                    <div className="flex flex-col gap-1">
                      <h4 className="text-sm font-bold uppercase tracking-widest text-on-surface-variant">Account</h4>
                      <button 
                        onClick={() => {
                          setActiveTab('Settings');
                          setIsUserPopupOpen(false);
                        }}
                        className="flex items-center gap-3 py-2 text-on-surface hover:text-primary transition-colors text-sm font-medium"
                      >
                        <UserIcon size={18} />
                        <span>Profile Settings</span>
                      </button>
                    </div>

                    <div className="h-px bg-outline-variant/10" />

                    <div className="flex flex-col gap-3">
                      <h4 className="text-sm font-bold uppercase tracking-widest text-on-surface-variant">Appearance</h4>
                      <div className="flex bg-surface-container-high rounded-xl p-1">
                        <button 
                          onClick={() => setTheme('light')}
                          className={cn(
                            "flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all",
                            theme === 'light' ? "bg-surface text-primary shadow-sm" : "text-on-surface-variant hover:text-on-surface"
                          )}
                        >
                          <Sun size={14} />
                          <span>Light</span>
                        </button>
                        <button 
                          onClick={() => setTheme('dark')}
                          className={cn(
                            "flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all",
                            theme === 'dark' ? "bg-surface text-primary shadow-sm" : "text-on-surface-variant hover:text-on-surface"
                          )}
                        >
                          <Moon size={14} />
                          <span>Dark</span>
                        </button>
                      </div>
                    </div>

                    <div className="h-px bg-outline-variant/10" />

                    <button 
                      onClick={() => signOut(auth)}
                      className="flex items-center gap-3 py-2 text-rose-500 hover:text-rose-600 transition-colors text-sm font-bold"
                    >
                      <LogOut size={18} />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>

          <div 
            onClick={() => setIsUserPopupOpen(!isUserPopupOpen)}
            className={cn(
              "flex items-center gap-4 p-4 rounded-2xl border transition-all cursor-pointer",
              isUserPopupOpen 
                ? "bg-surface-container-high border-primary/20" 
                : "bg-surface-container-low/30 border-outline-variant/5 hover:bg-surface-container-low/50",
              isSidebarCollapsed ? "w-12 h-12 p-0 justify-center" : "w-full"
            )}
          >
            <img 
              src={user.photoURL || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop"} 
              alt={user.displayName || "User"} 
              className="w-11 h-11 rounded-full object-cover border border-primary/10 shrink-0"
              referrerPolicy="no-referrer"
            />
            {!isSidebarCollapsed && (
              <div className="flex flex-col overflow-hidden">
                <span className="text-sm font-semibold text-on-surface tracking-tight truncate">{user.displayName}</span>
                <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant opacity-60">Mindful Guide</span>
              </div>
            )}
          </div>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col bg-background overflow-hidden relative">
        <div className="flex-1 overflow-y-auto pb-24 lg:pb-0">
          <header className="sticky top-0 z-50 flex items-center justify-between px-4 lg:px-8 py-4 bg-background/80 backdrop-blur-xl">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-surface-container-high text-on-surface-variant hover:text-primary transition-all"
            >
              <Zap size={20} />
            </button>
            <div className="flex flex-col relative">
              <div className="flex items-center gap-2 lg:gap-4">
                <button 
                  onClick={() => setIsCalendarOpen(!isCalendarOpen)}
                  className="flex items-center gap-2 text-on-surface-variant hover:text-primary transition-colors group"
                >
                  <h2 className="font-headline text-[10px] lg:text-sm font-medium tracking-widest uppercase truncate max-w-[150px] lg:max-w-none">
                    {`${selectedDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`}{selectedDate.toDateString() === todayRef.current.toDateString() ? " (TODAY)" : ""}
                  </h2>
                  <ChevronDown size={14} className={cn("transition-transform duration-300", isCalendarOpen && "rotate-180")} />
                </button>

              {selectedDate.toDateString() !== todayRef.current.toDateString() && (
                <button 
                  onClick={() => {
                    setSelectedDate(todayRef.current);
                    setViewDate(new Date(todayRef.current.getFullYear(), todayRef.current.getMonth(), 1));
                  }}
                  className="px-3 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-widest hover:bg-primary/20 transition-all"
                >
                  Go to Today
                </button>
              )}
            </div>

            <AnimatePresence>
              {isCalendarOpen && (
                <>
                  <div 
                    className="fixed inset-0 z-20" 
                    onClick={() => setIsCalendarOpen(false)} 
                  />
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute top-full left-0 mt-2 z-30 bg-surface-container-low border border-outline-variant/20 rounded-2xl shadow-2xl p-5 w-80"
                  >
                    <div className="flex flex-col gap-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex flex-col">
                          <span className="text-xs font-bold text-primary uppercase tracking-widest">
                            {viewDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                          </span>
                        </div>
                        <div className="flex gap-1">
                          <button 
                            onClick={() => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1))}
                            className="p-1.5 rounded-full hover:bg-surface-container-high text-on-surface-variant transition-colors"
                          >
                            <ChevronLeft size={16} />
                          </button>
                          <button 
                            onClick={() => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1))}
                            className="p-1.5 rounded-full hover:bg-surface-container-high text-on-surface-variant transition-colors"
                          >
                            <ChevronRight size={16} />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-7 gap-1 mb-2">
                        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, i) => (
                          <div key={`${day}-${i}`} className="text-[10px] font-bold text-on-surface-variant/40 text-center py-1">
                            {day}
                          </div>
                        ))}
                        {(() => {
                          const days = [];
                          const daysInMonth = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 0).getDate();
                          const firstDay = new Date(viewDate.getFullYear(), viewDate.getMonth(), 1).getDay();
                          
                          for (let i = 0; i < firstDay; i++) {
                            days.push(<div key={`empty-${i}`} />);
                          }
                          
                          for (let d = 1; d <= daysInMonth; d++) {
                            const date = new Date(viewDate.getFullYear(), viewDate.getMonth(), d);
                            const isSelected = date.toDateString() === selectedDate.toDateString();
                            const isToday = date.toDateString() === todayRef.current.toDateString();
                            
                            days.push(
                              <button
                                key={d}
                                onClick={() => {
                                  setSelectedDate(date);
                                  setIsCalendarOpen(false);
                                }}
                                className={cn(
                                  "w-9 h-9 rounded-xl flex items-center justify-center text-sm font-medium transition-all relative",
                                  isSelected 
                                    ? "bg-primary text-on-primary shadow-lg shadow-primary/20" 
                                    : isToday
                                      ? "bg-primary/10 text-primary border border-primary/20"
                                      : "hover:bg-surface-container-high text-on-surface"
                                )}
                              >
                                {d}
                                {isToday && !isSelected && (
                                  <div className="absolute bottom-1 w-1 h-1 rounded-full bg-primary" />
                                )}
                              </button>
                            );
                          }
                          return days;
                        })()}
                      </div>

                      <div className="pt-4 border-t border-outline-variant/10 flex items-center justify-between">
                        <button 
                          onClick={() => {
                            setSelectedDate(todayRef.current);
                            setViewDate(new Date(todayRef.current.getFullYear(), todayRef.current.getMonth(), 1));
                            setIsCalendarOpen(false);
                          }}
                          className="text-[10px] font-bold text-primary uppercase tracking-widest hover:opacity-80 transition-opacity"
                        >
                          Today: {todayRef.current.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </button>
                        <button 
                          onClick={() => setIsCalendarOpen(false)}
                          className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest hover:text-on-surface transition-colors"
                        >
                          Close
                        </button>
                      </div>
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>
          
          <div className="flex items-center gap-2 lg:gap-6">
            <div className="relative hidden md:flex items-center group">
              <Search className="absolute left-3 text-on-surface-variant group-focus-within:text-primary transition-colors" size={18} />
              <input 
                type="text" 
                placeholder="Finding peace..."
                className="bg-surface-container-low/50 border border-outline-variant/20 rounded-full pl-10 pr-4 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant/40 focus:ring-1 focus:ring-primary/20 w-40 lg:w-80 transition-all outline-none"
              />
            </div>
            <div className="relative">
              <button 
                onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                className="relative text-on-surface-variant hover:text-primary transition-colors p-2 lg:p-2.5 w-9 h-9 lg:w-10 lg:h-10 flex items-center justify-center rounded-full hover:bg-surface-container-high"
              >
                <Bell className="w-[18px] h-[18px] lg:w-5 lg:h-5" />
                {notifications.filter(n => !n.read).length > 0 && (
                  <span className="absolute top-1 right-1 w-3.5 h-3.5 lg:w-4 lg:h-4 bg-rose-500 text-white text-[8px] lg:text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-background">
                    {notifications.filter(n => !n.read).length}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {isNotificationsOpen && (
                  <>
                    <div 
                      className="fixed inset-0 z-40" 
                      onClick={() => setIsNotificationsOpen(false)} 
                    />
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute top-full right-0 mt-2 w-80 bg-surface-container-low border border-outline-variant/20 rounded-2xl shadow-2xl z-50 overflow-hidden"
                    >
                      <div className="p-4 border-b border-outline-variant/10 flex items-center justify-between bg-surface-container-high/30">
                        <h3 className="text-xs font-bold uppercase tracking-widest text-on-surface">Notifications</h3>
                        {notifications.length > 0 && (
                          <button 
                            onClick={() => setNotifications([])}
                            className="text-[10px] font-bold text-primary uppercase tracking-widest hover:opacity-80 transition-opacity"
                          >
                            Clear All
                          </button>
                        )}
                      </div>
                      <div className="max-h-96 overflow-y-auto scrollbar-hide">
                        {notifications.length === 0 ? (
                          <div className="p-8 flex flex-col items-center justify-center gap-3 text-center">
                            <div className="w-12 h-12 rounded-full bg-surface-container-high flex items-center justify-center text-on-surface-variant/20">
                              <Bell size={24} />
                            </div>
                            <p className="text-xs text-on-surface-variant font-medium">No new notifications</p>
                          </div>
                        ) : (
                          <div className="flex flex-col">
                            {notifications.map((n) => (
                              <div 
                                key={n.id}
                                onClick={() => {
                                  setNotifications(prev => prev.map(notif => notif.id === n.id ? { ...notif, read: true } : notif));
                                }}
                                className={cn(
                                  "p-4 border-b border-outline-variant/5 hover:bg-surface-container-high transition-colors cursor-pointer flex gap-3",
                                  !n.read && "bg-primary/5"
                                )}
                              >
                                <div className={cn(
                                  "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
                                  n.type === 'reminder' ? "bg-primary/10 text-primary" : "bg-secondary/10 text-secondary"
                                )}>
                                  {n.type === 'reminder' ? <Timer size={14} /> : <Trophy size={14} />}
                                </div>
                                <div className="flex flex-col gap-0.5 overflow-hidden">
                                  <span className="text-xs font-bold text-on-surface truncate">{n.title}</span>
                                  <p className="text-[11px] text-on-surface-variant leading-tight line-clamp-2">{n.message}</p>
                                  <span className="text-[9px] text-on-surface-variant/40 mt-1 font-medium">
                                    {n.time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
            <button 
              onClick={() => setIsMobileChatOpen(true)}
              className="lg:hidden w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary hover:bg-primary/20 transition-colors"
            >
              <MessageCircle size={18} />
            </button>
            <button className="hidden sm:flex w-9 h-9 lg:w-10 lg:h-10 rounded-full bg-surface-container-high items-center justify-center text-on-surface-variant hover:text-primary transition-colors">
              <Sprout className="w-[18px] h-[18px] lg:w-5 lg:h-5" />
            </button>
          </div>
        </header>

        <div className="px-4 lg:px-8 pb-12 flex flex-col gap-8 lg:gap-12">
          {activeTab === 'Home' && (
            <>
              {/* Hero Section */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
                <div className="bg-surface-container-low p-6 lg:p-10 rounded-[2rem] lg:rounded-[2.5rem] border border-outline-variant/10 flex flex-col md:flex-row lg:flex-col xl:flex-row gap-6 lg:gap-10 items-center">
                  <div className="relative w-32 h-32 lg:w-48 lg:h-48 flex-shrink-0">
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                      {/* Outer Ring Background (Good Habits) */}
                      <circle
                        cx="50"
                        cy="50"
                        r="44"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="10"
                        className="text-surface-container-highest"
                      />
                      {/* Outer Ring Progress (Good Habits) */}
                      <motion.circle
                        cx="50"
                        cy="50"
                        r="44"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="10"
                        strokeDasharray="276.46"
                        initial={{ strokeDashoffset: 276.46 }}
                        animate={{ strokeDashoffset: 276.46 - (276.46 * (goodHabitProgress / 100)) }}
                        transition={{ duration: 2, ease: "easeOut" }}
                        className="text-primary"
                        strokeLinecap="round"
                      />
                      
                      {/* Inner Ring Background (Bad Habits) */}
                      <circle
                        cx="50"
                        cy="50"
                        r="32"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="10"
                        className="text-surface-container-highest"
                      />
                      {/* Inner Ring Progress (Bad Habits) */}
                      <motion.circle
                        cx="50"
                        cy="50"
                        r="32"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="10"
                        strokeDasharray="201.06"
                        initial={{ strokeDashoffset: 201.06 }}
                        animate={{ strokeDashoffset: 201.06 - (201.06 * (badHabitRelease / 100)) }}
                        transition={{ duration: 2, ease: "easeOut", delay: 0.2 }}
                        className="text-secondary"
                        strokeLinecap="round"
                      />
                    </svg>
                    
                    {/* Icons at the start of the rings */}
                    <div className="absolute inset-0 flex flex-col items-center pointer-events-none">
                      <div className="w-full h-full relative">
                        {/* Good Habit Icon */}
                        <div className="absolute top-[1.5px] left-1/2 -translate-x-1/2 w-5 h-5 rounded-full bg-primary flex items-center justify-center text-on-primary shadow-sm">
                          <Sprout size={10} />
                        </div>
                        {/* Bad Habit Icon */}
                        <div className="absolute top-[24.5px] left-1/2 -translate-x-1/2 w-5 h-5 rounded-full bg-secondary flex items-center justify-center text-on-secondary shadow-sm">
                          <Wind size={10} />
                        </div>
                      </div>
                    </div>

                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-xl lg:text-3xl font-headline font-light text-on-surface">{Math.round((goodHabitProgress + badHabitRelease) / 2)}%</span>
                      <span className="text-[8px] lg:text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Overall</span>
                    </div>
                  </div>

                  <div className="flex flex-row md:flex-col gap-4 lg:gap-6 w-full justify-around md:justify-start">
                    <div className="flex items-center gap-3 lg:gap-4">
                      <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-xl lg:rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                        <Sprout className="w-5 h-5 lg:w-6 lg:h-6" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-lg lg:text-xl font-headline font-medium text-on-surface leading-tight lg:leading-7">{completedRitualsCount}/{rituals.length}</span>
                        <span className="text-[8px] lg:text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Good</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3 lg:gap-4">
                      <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-xl lg:rounded-2xl bg-secondary/10 flex items-center justify-center text-secondary">
                        <Wind className="w-5 h-5 lg:w-6 lg:h-6" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-lg lg:text-xl font-headline font-medium text-on-surface leading-tight lg:leading-7">{completedPatternsCount}/{patterns.length}</span>
                        <span className="text-[8px] lg:text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Bad</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-surface-container-low p-6 lg:p-10 rounded-[2rem] lg:rounded-[2.5rem] border border-outline-variant/10 flex flex-col gap-6 lg:gap-8">
                  <div className="flex flex-col gap-6">
                    <div className="flex justify-between items-end">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-1.5 group relative">
                          <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">PERFECT DAY STREAK</span>
                          <button 
                            onMouseEnter={() => setIsStreakTooltipOpen(true)}
                            onMouseLeave={() => setIsStreakTooltipOpen(false)}
                            className="text-on-surface-variant/40 hover:text-primary transition-colors"
                          >
                            <HelpCircle size={12} />
                          </button>
                          
                          {isStreakTooltipOpen && (
                            <motion.div 
                              initial={{ opacity: 0, y: 10, scale: 0.95 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              className="absolute bottom-full left-0 mb-2 w-64 p-4 bg-surface-container-high border border-outline-variant/20 rounded-2xl shadow-2xl z-[100] pointer-events-none"
                            >
                              <div className="flex flex-col gap-2">
                                <span className="text-xs font-bold text-primary uppercase tracking-widest">How it works</span>
                                <p className="text-[11px] text-on-surface-variant leading-relaxed">
                                  A Perfect Day is achieved when you complete <span className="text-primary font-bold">all active rituals</span> for the day. 
                                  Maintaining this consistency builds your streak and unlocks higher achievement badges.
                                </p>
                              </div>
                              <div className="absolute top-full left-4 w-3 h-3 bg-surface-container-high border-r border-b border-outline-variant/20 rotate-45 -translate-y-1.5" />
                            </motion.div>
                          )}
                        </div>
                        <div className="flex items-baseline gap-2">
                          <span className="text-4xl lg:text-6xl font-headline font-light text-primary">{overallStreak}</span>
                          <span className="text-xs lg:text-sm text-on-surface-variant font-medium">Days</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 pb-1">
                        <button 
                          onClick={() => setIsAchievementsModalOpen(true)}
                          className="relative group cursor-pointer hover:scale-105 transition-transform active:scale-95"
                        >
                          <div className={cn("w-10 h-10 lg:w-12 lg:h-12 rounded-full bg-gradient-to-br from-primary/30 to-primary/5 flex items-center justify-center border border-primary/20 shadow-inner", currentBadge.color)}>
                            <currentBadge.icon className="w-5 h-5 lg:w-6 lg:h-6 drop-shadow-[0_0_8px_rgba(163,177,138,0.5)]" />
                          </div>
                          <div className="absolute -bottom-1 -right-1 bg-secondary text-on-secondary text-[7px] lg:text-[8px] font-black px-1.5 py-0.5 rounded-full border border-background">
                            {currentBadge.level}
                          </div>
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-col gap-1 overflow-x-auto scrollbar-hide">
                      <div className="flex gap-2 min-w-max">
                        {Array.from({ length: 7 }).map((_, i) => {
                          const date = new Date(todayRef.current);
                          date.setDate(date.getDate() - (6 - i));
                          const dateStr = getLocalDateString(date);
                          const logsForDay = habitLogs.filter(log => rituals.some(r => r.id === log.habitId) && log.date === dateStr);
                          const isPerfectDay = rituals.length > 0 && rituals.every(r => logsForDay.some(log => log.habitId === r.id));
                          const isPartialDay = !isPerfectDay && logsForDay.length > 0;
                          const dayLabel = date.toLocaleDateString('en-US', { weekday: 'narrow' });
                          return (
                            <div key={i} className="flex flex-col items-center gap-1.5">
                              <span className="text-[8px] font-bold text-on-surface-variant/40 uppercase tracking-tighter">{dayLabel}</span>
                              <div className={cn(
                                "w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold transition-all",
                                isPerfectDay 
                                  ? "bg-primary text-on-primary shadow-sm" 
                                  : isPartialDay
                                    ? "bg-primary/20 text-primary border border-primary/30"
                                    : "bg-surface-container-highest text-on-surface-variant/30 border border-outline-variant/5"
                              )}>
                                {isPerfectDay ? <Check size={10} strokeWidth={4} /> : isPartialDay ? <div className="w-1 h-1 rounded-full bg-primary" /> : ""}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="pt-0 border-t border-outline-variant/10 flex flex-col gap-6">
                    {/* Achievement Progress simplified to only show current target if applicable */}
                    {currentBadge.next && (
                      <div className="flex flex-col gap-3 py-0.5 mt-0">
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Next Milestone: {currentBadge.next} Days</span>
                          <Trophy size={16} className="text-on-surface-variant opacity-30" />
                        </div>
                        <div className="h-2 w-full bg-surface-container-highest rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${(overallStreak / currentBadge.next) * 100}%` }}
                            className="h-full bg-primary"
                          />
                        </div>
                        <div className="flex justify-between text-[9px] font-bold text-on-surface-variant/60 uppercase tracking-tighter">
                          <span>{overallStreak} Days</span>
                          <span>{currentBadge.next} Days</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Rituals and Patterns Section */}
            <DndContext 
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragStart={(event) => setActiveId(event.active.id.toString())}
              onDragEnd={(event) => {
                handleDragEnd(event);
                setActiveId(null);
              }}
              onDragCancel={() => setActiveId(null)}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
                <div className="flex flex-col gap-4 lg:gap-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Sprout className="text-primary w-5 h-5 lg:w-6 lg:h-6" />
                      <h3 className="text-xl lg:text-2xl font-headline font-light text-on-surface">Good Habits</h3>
                    </div>
                    <button 
                      onClick={() => setIsEditingGoodHabits(!isEditingGoodHabits)}
                      className={cn(
                        "p-2.5 rounded-full transition-all",
                        isEditingGoodHabits 
                          ? "bg-primary text-on-primary shadow-lg shadow-primary/20" 
                          : "bg-surface-container-high/50 text-on-surface-variant hover:text-primary hover:bg-primary/10"
                      )}
                    >
                      <Pencil size={16} />
                    </button>
                  </div>
                  
                  <div className="flex flex-col gap-4">
                    <SortableContext 
                      items={rituals.map(h => h.id)}
                      strategy={verticalListSortingStrategy}
                    >
                      {rituals.map(habit => (
                        <SortableHabitItem 
                          key={habit.id}
                          habit={habit}
                          isEditing={isEditingGoodHabits}
                          onEdit={handleEditHabit}
                          onArchive={handleArchiveHabit}
                          onDelete={handleDeleteHabit}
                          onToggle={toggleHabit}
                          progress={getHabitProgress(habit.id)}
                          streak={calculateStreak(habit.id)}
                          onStartTimer={(h) => setActiveSession({ 
                            habitId: h.id, 
                            title: h.name,
                            remaining: h.timerDuration || 0, 
                            isActive: true, 
                            duration: h.timerDuration || 0,
                            color: h.color,
                            icon: h.icon,
                            startTime: Date.now()
                          })}
                          isActiveTimer={activeSession?.habitId === habit.id}
                          onClick={() => {
                            setSelectedHabitForDetail(habit);
                            setIsHabitDetailModalOpen(true);
                          }}
                        />
                      ))}
                    </SortableContext>
                    <button 
                      onClick={() => setIsAddHabitModalOpen(true)}
                      className="bg-surface-container-low/20 p-6 rounded-3xl border border-dashed border-outline-variant/30 flex items-center justify-center gap-3 text-on-surface-variant hover:text-on-surface hover:border-outline-variant transition-all group"
                    >
                      <Plus size={20} className="group-hover:rotate-90 transition-transform" />
                      <span className="text-lg font-light italic">Add a new habit...</span>
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-4 lg:gap-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Wind className="text-secondary w-5 h-5 lg:w-6 lg:h-6" />
                      <h3 className="text-xl lg:text-2xl font-headline font-light text-on-surface">Bad Habits</h3>
                    </div>
                    <button 
                      onClick={() => setIsEditingBadHabits(!isEditingBadHabits)}
                      className={cn(
                        "p-2.5 rounded-full transition-all",
                        isEditingBadHabits 
                          ? "bg-secondary text-on-secondary shadow-lg shadow-secondary/20" 
                          : "bg-surface-container-high/50 text-on-surface-variant hover:text-secondary hover:bg-secondary/10"
                      )}
                    >
                      <Pencil size={16} />
                    </button>
                  </div>
                  
                  <div className="flex flex-col gap-4">
                    <SortableContext 
                      items={patterns.map(h => h.id)}
                      strategy={verticalListSortingStrategy}
                    >
                      {patterns.map(habit => (
                        <SortableHabitItem 
                          key={habit.id}
                          habit={habit}
                          isEditing={isEditingBadHabits}
                          onEdit={handleEditHabit}
                          onArchive={handleArchiveHabit}
                          onDelete={handleDeleteHabit}
                          onToggle={toggleHabit}
                          progress={getHabitProgress(habit.id)}
                          streak={calculateStreak(habit.id)}
                          onStartTimer={(h) => setActiveSession({ 
                            habitId: h.id, 
                            title: h.name,
                            remaining: h.timerDuration || 0, 
                            isActive: true, 
                            duration: h.timerDuration || 0,
                            color: h.color,
                            icon: h.icon,
                            startTime: Date.now()
                          })}
                          isActiveTimer={activeSession?.habitId === habit.id}
                          onClick={() => {
                            setSelectedHabitForDetail(habit);
                            setIsHabitDetailModalOpen(true);
                          }}
                        />
                      ))}
                    </SortableContext>
                    <button 
                      onClick={() => setIsAddHabitModalOpen(true)}
                      className="bg-surface-container-low/20 p-6 rounded-3xl border border-dashed border-outline-variant/30 flex items-center justify-center gap-3 text-on-surface-variant hover:text-on-surface hover:border-outline-variant transition-all group"
                    >
                      <Plus size={20} className="group-hover:rotate-90 transition-transform" />
                      <span className="text-lg font-light italic">Add a new pattern...</span>
                    </button>
                  </div>
                </div>
              </div>
              <DragOverlay adjustScale={true}>
                {activeId ? (
                  <div className="w-full opacity-90 scale-[1.02] rotate-1 shadow-2xl">
                    {(() => {
                      const habit = habitsList.find(h => h.id === activeId);
                      if (!habit) return null;
                      const progress = getHabitProgress(habit.id);
                      const streak = calculateStreak(habit.id);
                      return (
                        <div 
                          className={cn(
                            "p-6 rounded-3xl border flex items-center justify-between transition-all relative overflow-hidden",
                            progress === 100 ? "border-primary/10" : "border-outline-variant/5"
                          )}
                          style={{
                            backgroundColor: progress === 100 ? 'rgba(163, 177, 138, 0.08)' : 'var(--surface-container-low)'
                          }}
                        >
                          <div className="flex items-center gap-3.5 flex-1 z-10">
                            <div className="p-1 -ml-2 text-on-surface-variant/30">
                              <MoreVertical size={20} />
                            </div>
                            <div className="w-14 h-14 rounded-2xl bg-surface-container-high flex items-center justify-center">
                              {habit.icon && <habit.icon size={24} className={habit.textColor} />}
                            </div>
                            <div className="flex flex-col">
                              <h4 className="text-lg font-medium text-on-surface">{habit.name}</h4>
                              <p className="text-sm text-on-surface-variant">
                                {streak} day streak
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-4">
                            <div className={cn(
                              "w-8 h-8 rounded-full border-2 flex items-center justify-center",
                              progress === 100
                                ? `${habit.color} border-transparent text-on-primary` 
                                : "border-outline-variant"
                            )}>
                              {progress === 100 && <Check size={16} />}
                            </div>
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                ) : null}
              </DragOverlay>
            </DndContext>
            </>
          )}

          {activeTab === 'Habits' && (
            <div className="flex flex-col gap-8">
              <div className="flex flex-col gap-2">
                <h2 className="text-4xl font-headline font-light text-on-surface">Habit Management</h2>
                <p className="text-on-surface-variant">Refine and organize your daily habits.</p>
              </div>

              <div className="flex flex-col gap-8">
                {/* Filter Tabs */}
                <div className="flex items-center gap-2 p-1.5 bg-surface-container-low rounded-2xl w-fit border border-outline-variant/10">
                  {(['Good', 'Bad', 'Archived'] as const).map((filter) => (
                    <button
                      key={filter}
                      onClick={() => setHabitFilter(filter)}
                      className={cn(
                        "px-6 py-2.5 rounded-xl text-sm font-bold transition-all uppercase tracking-widest",
                        habitFilter === filter 
                          ? "bg-primary text-on-primary shadow-lg shadow-primary/20" 
                          : "text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high"
                      )}
                    >
                      {filter === 'Bad' ? 'Bad Habits' : filter === 'Good' ? 'Good Habits' : 'Archived'}
                    </button>
                  ))}
                </div>

                {/* Habit List */}
                <div className="flex flex-col gap-6">
                  {habitsList
                    .filter(h => {
                      if (habitFilter === 'Archived') return h.isArchived;
                      if (habitFilter === 'Good') return h.type === 'ritual' && !h.isArchived;
                      if (habitFilter === 'Bad') return h.type === 'pattern' && !h.isArchived;
                      return false;
                    })
                    .map(habit => (
                      <div key={habit.id} className="bg-surface-container-low/40 p-8 rounded-[2.5rem] border border-outline-variant/10 flex flex-col gap-8 group hover:bg-surface-container-low transition-all">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                          <div className="flex items-center gap-6">
                            <div className="w-16 h-16 rounded-3xl bg-surface-container-high flex items-center justify-center group-hover:scale-110 transition-transform">
                              {habit.icon && <habit.icon size={28} className={habit.textColor} />}
                            </div>
                            <div className="flex flex-col gap-1">
                              <h4 className="text-xl font-headline font-medium text-on-surface">{habit.name}</h4>
                              <div className="flex items-center gap-3">
                                <p className="text-xs text-on-surface-variant uppercase font-black tracking-widest opacity-60">
                                  {calculateStreak(habit.id)} day streak
                                </p>
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-3">
                            <button 
                              onClick={() => handleEditHabit(habit)}
                              className="p-3 rounded-2xl bg-surface-container-high text-on-surface-variant hover:text-primary hover:bg-primary/10 transition-all"
                              title="Edit"
                            >
                              <Pencil size={18} />
                            </button>
                            {!habit.isArchived ? (
                              <button 
                                onClick={() => handleArchiveHabit(habit.id)}
                                className="p-3 rounded-2xl bg-surface-container-high text-on-surface-variant hover:text-amber-500 hover:bg-amber-500/10 transition-all"
                                title="Archive"
                              >
                                <Archive size={18} />
                              </button>
                            ) : (
                              <button 
                                onClick={() => {
                                  setHabitsList(prev => prev.map(h => h.id === habit.id ? { ...h, isArchived: false } : h));
                                }}
                                className="p-3 rounded-2xl bg-surface-container-high text-on-surface-variant hover:text-primary hover:bg-primary/10 transition-all"
                                title="Restore"
                              >
                                <Sprout size={18} />
                              </button>
                            )}
                            <button 
                              onClick={() => handleDeleteHabit(habit.id)}
                              className="p-3 rounded-2xl bg-surface-container-high text-on-surface-variant hover:text-rose-500 hover:bg-rose-500/10 transition-all"
                              title="Delete"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </div>

                        <div className="w-full">
                          <Heatmap color={habit.color} logs={habitLogs.filter(log => log.habitId === habit.id)} />
                        </div>
                      </div>
                    ))}
                  
                  {habitFilter !== 'Archived' && (
                    <button 
                      onClick={() => setIsAddHabitModalOpen(true)}
                      className="bg-surface-container-low/20 p-8 rounded-[2.5rem] border border-dashed border-outline-variant/30 flex flex-col items-center justify-center gap-4 text-on-surface-variant hover:text-on-surface hover:border-outline-variant transition-all group min-h-[160px]"
                    >
                      <div className="w-12 h-12 rounded-full bg-surface-container-high/50 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Plus size={24} className="group-hover:rotate-90 transition-transform duration-300" />
                      </div>
                      <span className="text-sm font-medium italic">Add a new {habitFilter === 'Good' ? 'good habit' : 'bad habit'}...</span>
                    </button>
                  )}
                </div>
              </div>

            </div>
          )}

          {activeTab === 'Countdown' && (
            <CountdownView
              countdowns={countdowns}
              onAdd={() => {
                setCountdownToEdit(null);
                setIsAddCountdownModalOpen(true);
              }}
              onEdit={handleEditCountdown}
              onDelete={handleDeleteCountdown}
              onTogglePin={(countdown) => handleUpdateCountdown({ ...countdown, isPinned: !countdown.isPinned })}
            />
          )}

          {activeTab === 'Timer' && (
            <TimerView 
              timers={timers} 
              habits={habitsList}
              activeSession={activeSession}
              onAdd={() => {
                setTimerToEdit(null);
                setIsAddTimerModalOpen(true);
              }} 
              onDelete={handleDeleteTimer}
              onUpdate={handleUpdateTimer}
              onEdit={handleEditTimer}
              onStartFromHabit={(habit) => {
                if (activeSession?.habitId === habit.id) {
                  const newIsActive = !activeSession.isActive;
                  setActiveSession(prev => prev ? { ...prev, isActive: newIsActive } : null);
                  
                  // Sync pause state to Firestore
                  if (!newIsActive && user) {
                    updateDoc(doc(db, `users/${user.uid}/habits`, habit.id), {
                      timerRemaining: activeSession.remaining
                    }).catch(e => console.error("Failed to sync paused habit timer:", e));
                  }
                  return;
                }

                const remaining = (habit.timerRemaining !== undefined && habit.timerRemaining > 0) 
                  ? habit.timerRemaining 
                  : (habit.timerDuration || 1500);
                
                setActiveSession({
                  habitId: habit.id,
                  title: habit.name,
                  remaining: remaining,
                  duration: habit.timerDuration || 1500,
                  isActive: true,
                  color: habit.color,
                  icon: habit.icon,
                  startTime: Date.now() - ((habit.timerDuration || 1500) - remaining) * 1000
                });
              }}
              onStartTimer={(timer) => {
                if (activeSession?.timerId === timer.id) {
                  const newIsActive = !activeSession.isActive;
                  setActiveSession(prev => prev ? { ...prev, isActive: newIsActive } : null);
                  
                  // Sync pause state to Firestore
                  if (!newIsActive && user) {
                    updateDoc(doc(db, `users/${user.uid}/timers`, timer.id), {
                      remaining: activeSession.remaining,
                      isRunning: false
                    }).catch(e => console.error("Failed to sync paused timer:", e));
                  }
                  return;
                }

                const remaining = timer.remaining > 0 ? timer.remaining : timer.duration;
                
                setActiveSession({
                  timerId: timer.id,
                  title: timer.title,
                  remaining: remaining,
                  duration: timer.duration,
                  isActive: true,
                  startTime: Date.now() - (timer.duration - remaining) * 1000
                });
              }}
              onResetHabitTimer={async (habitId) => {
                if (activeSession?.habitId === habitId) {
                  setActiveSession(null);
                }
                if (user) {
                  const habit = habitsList.find(h => h.id === habitId);
                  if (habit) {
                    await updateDoc(doc(db, `users/${user.uid}/habits`, habitId), {
                      timerRemaining: habit.timerDuration || 1500
                    });
                  }
                }
              }}
            />
          )}

          {activeTab === 'Progress' && (
            <div className="flex flex-col gap-8">
              <div className="flex flex-col gap-2">
                <h2 className="text-4xl font-headline font-light text-on-surface">Progress</h2>
                <p className="text-on-surface-variant">Visualize your journey towards stillness.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                  <CalendarView 
                    logs={habitLogs} 
                    habits={rituals.concat(patterns)} 
                    selectedDate={selectedDate}
                    onSelectDate={(date) => {
                      setSelectedDate(date);
                      setViewDate(new Date(date.getFullYear(), date.getMonth(), 1));
                    }}
                  />
                </div>
                <div className="flex flex-col gap-8">
                  <div className="bg-surface-container-low p-8 rounded-[2.5rem] border border-outline-variant/10 flex flex-col gap-8">
                    <div className="flex justify-between items-center">
                      <h3 className="text-xl font-headline font-medium text-on-surface">Consistency</h3>
                    </div>

                    <div className="w-full h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={consistencyData}>
                          <defs>
                            <linearGradient id="colorFlow" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#a3b18a" stopOpacity={0.3}/>
                              <stop offset="95%" stopColor="#a3b18a" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#2d3329" opacity={0.2} />
                          <XAxis 
                            dataKey="name" 
                            axisLine={false} 
                            tickLine={false} 
                            tick={{ fill: '#8b9285', fontSize: 11, fontWeight: 500 }}
                            dy={15}
                          />
                          <YAxis hide />
                          <Tooltip 
                            contentStyle={{ backgroundColor: '#1a1d17', border: '1px solid #2d3329', borderRadius: '16px', color: '#e5e7eb' }}
                            itemStyle={{ color: '#a3b18a' }}
                          />
                          <Area 
                            type="monotone" 
                            dataKey="value" 
                            stroke="#a3b18a" 
                            strokeWidth={3}
                            fillOpacity={1} 
                            fill="url(#colorFlow)" 
                            animationDuration={2000}
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-surface-container-low p-8 rounded-[2.5rem] border border-outline-variant/10 flex flex-col gap-6">
                  <h3 className="text-xl font-headline font-medium text-on-surface">Good Habit Completion</h3>
                  <div className="flex flex-col gap-4">
                    {rituals.map(h => {
                      const progress = getHabitProgressForPeriod(h.id, 30);
                      return (
                        <div key={h.id} className="flex flex-col gap-2">
                          <div className="flex justify-between items-center text-sm">
                            <span className="text-on-surface font-medium">{h.name}</span>
                            <span className="text-primary font-bold">{progress}%</span>
                          </div>
                          <div className="h-1.5 w-full bg-surface-container-highest rounded-full overflow-hidden">
                            <div className="h-full bg-primary rounded-full" style={{ width: `${progress}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
                <div className="bg-surface-container-low p-8 rounded-[2.5rem] border border-outline-variant/10 flex flex-col gap-6">
                  <h3 className="text-xl font-headline font-medium text-on-surface">Bad Habit Release</h3>
                  <div className="flex flex-col gap-4">
                    {patterns.map(h => {
                      const progress = getHabitProgressForPeriod(h.id, 30);
                      return (
                        <div key={h.id} className="flex flex-col gap-2">
                          <div className="flex justify-between items-center text-sm">
                            <span className="text-on-surface font-medium">{h.name}</span>
                            <span className="text-secondary font-bold">{progress}%</span>
                          </div>
                          <div className="h-1.5 w-full bg-surface-container-highest rounded-full overflow-hidden">
                            <div className="h-full bg-secondary rounded-full" style={{ width: `${progress}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'Settings' && (
            <div className="flex flex-col gap-8">
              <div className="flex flex-col gap-2">
                <h2 className="text-4xl font-headline font-light text-on-surface">Settings</h2>
                <p className="text-on-surface-variant">Personalize your journey towards stillness.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="flex flex-col gap-6">
                  <div className="bg-surface-container-low p-8 rounded-[2.5rem] border border-outline-variant/10 flex flex-col gap-6">
                    <h3 className="text-xl font-headline font-medium text-on-surface">Profile</h3>
                    <div className="flex items-center gap-6">
                      <img 
                        src={user?.photoURL || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop"} 
                        alt="Profile" 
                        className="w-24 h-24 rounded-full object-cover border-4 border-primary/20"
                        referrerPolicy="no-referrer"
                      />
                      <div className="flex flex-col gap-2">
                        <button className="px-4 py-2 rounded-full bg-primary text-on-primary text-xs font-bold hover:opacity-90 transition-all">Change Photo</button>
                        <button className="px-4 py-2 rounded-full bg-surface-container-high text-on-surface-variant text-xs font-bold hover:text-on-surface transition-all">Remove</button>
                      </div>
                    </div>
                    <div className="flex flex-col gap-4">
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant ml-1">Display Name</label>
                        <input type="text" defaultValue={user?.displayName || "Alex Frost"} className="bg-surface-container-high/50 border border-outline-variant/20 rounded-2xl px-4 py-3 text-sm text-on-surface focus:ring-1 focus:ring-primary/20 outline-none" />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant ml-1">Email Address</label>
                        <input type="email" defaultValue={user?.email || "alex.frost@habio.com"} className="bg-surface-container-high/50 border border-outline-variant/20 rounded-2xl px-4 py-3 text-sm text-on-surface focus:ring-1 focus:ring-primary/20 outline-none disabled:opacity-50" disabled />
                      </div>
                    </div>
                  </div>

                  <div className="bg-surface-container-low p-8 rounded-[2.5rem] border border-outline-variant/10 flex flex-col gap-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                        <ImageIcon size={20} />
                      </div>
                      <h3 className="text-xl font-headline font-medium text-on-surface">Google Integration</h3>
                    </div>
                    <div className="flex flex-col gap-4">
                      <div className="flex items-center justify-between">
                        <div className="flex flex-col">
                          <span className="text-sm font-medium text-on-surface">Google Sheets Reports</span>
                          <span className="text-xs text-on-surface-variant">Allow AI to create progress reports in Google Sheets</span>
                        </div>
                        {googleAccessToken ? (
                          <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2 text-primary">
                              <CheckCircle2 size={16} />
                              <span className="text-xs font-bold uppercase tracking-wider">Connected</span>
                            </div>
                            <button 
                              onClick={handleDisconnectGoogleSheets}
                              className="text-xs text-rose-500 hover:underline font-bold uppercase tracking-wider"
                            >
                              Disconnect
                            </button>
                          </div>
                        ) : (
                          <button 
                            onClick={handleConnectGoogleSheets}
                            className="px-4 py-2 rounded-full bg-primary text-on-primary text-xs font-bold hover:opacity-90 transition-all"
                          >
                            Connect
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-6">
                  <div className="bg-surface-container-low p-8 rounded-[2.5rem] border border-outline-variant/10 flex flex-col gap-6">
                    <h3 className="text-xl font-headline font-medium text-on-surface">Preferences</h3>
                    <div className="flex flex-col gap-4">
                      {[
                        { label: 'AI Insights', desc: 'Personalized habit optimization tips', active: true },
                        { label: 'Soundscapes', desc: 'Ambient sounds during meditation', active: false },
                        { label: 'Public Profile', desc: 'Share your flow with the community', active: false }
                      ].map((pref, i) => (
                        <div key={i} className="flex items-center justify-between py-2">
                          <div className="flex flex-col">
                            <span className="text-sm font-medium text-on-surface">{pref.label}</span>
                            <span className="text-xs text-on-surface-variant">{pref.desc}</span>
                          </div>
                          <button className={cn("w-12 h-6 rounded-full transition-all relative", pref.active ? "bg-primary" : "bg-surface-container-highest")}>
                            <div className={cn("absolute top-1 w-4 h-4 rounded-full bg-white transition-all", pref.active ? "right-1" : "left-1")} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-surface-container-low p-8 rounded-[2.5rem] border border-outline-variant/10 flex flex-col gap-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                        <Brain size={20} />
                      </div>
                      <h3 className="text-xl font-headline font-medium text-on-surface">AI Configuration</h3>
                    </div>
                    <div className="flex flex-col gap-4">
                      <div className="flex flex-col gap-2">
                        <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant ml-1">Intelligence Model</label>
                        <select 
                          value={aiModel}
                          onChange={(e) => setAiModel(e.target.value)}
                          className="bg-surface-container-high/50 border border-outline-variant/20 rounded-2xl px-4 py-3 text-sm text-on-surface focus:ring-1 focus:ring-primary/20 outline-none cursor-pointer"
                        >
                          <optgroup label="Google Gemini">
                            <option value="gemini-flash-latest">Gemini Flash (Stable)</option>
                            <option value="gemini-3-flash-preview">Gemini 3 Flash (Recommended)</option>
                            <option value="gemini-3.1-pro-preview">Gemini 3.1 Pro</option>
                            <option value="gemini-2.0-flash-exp">Gemini 2.0 Flash</option>
                          </optgroup>
                          <optgroup label="OpenRouter (Requires Key)">
                            <option value="anthropic/claude-3.5-sonnet">Claude 3.5 Sonnet</option>
                            <option value="openai/gpt-4o-mini">GPT-4o Mini</option>
                            <option value="meta-llama/llama-3.1-8b-instruct">Llama 3.1 8B</option>
                            <option value="mistralai/mistral-7b-instruct">Mistral 7B</option>
                          </optgroup>
                        </select>
                        <p className="text-[10px] text-on-surface-variant px-1">
                          Note: OpenRouter models require an <code className="bg-surface-container-highest px-1 rounded">OPENROUTER_API_KEY</code> in your Secrets.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-surface-container-low p-8 rounded-[2.5rem] border border-outline-variant/10 flex flex-col gap-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                        <Bell size={20} />
                      </div>
                      <h3 className="text-xl font-headline font-medium text-on-surface">Notifications</h3>
                    </div>
                    
                    <div className="flex flex-col gap-6">
                      <div className="flex items-center justify-between">
                        <div className="flex flex-col">
                          <span className="text-sm font-medium text-on-surface">Timer Alerts</span>
                          <span className="text-xs text-on-surface-variant">Play a sound when a session completes</span>
                        </div>
                        <button 
                          onClick={() => setIsTimerAlertEnabled(!isTimerAlertEnabled)}
                          className={cn("w-12 h-6 rounded-full transition-all relative", isTimerAlertEnabled ? "bg-primary" : "bg-surface-container-highest")}
                        >
                          <div className={cn("absolute top-1 w-4 h-4 rounded-full bg-white transition-all", isTimerAlertEnabled ? "right-1" : "left-1")} />
                        </button>
                      </div>

                      <AnimatePresence>
                        {isTimerAlertEnabled && (
                          <motion.div 
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="flex flex-col gap-4 overflow-hidden"
                          >
                            <div className="flex flex-col gap-2">
                              <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant ml-1">Alert Sound</label>
                              <div className="grid grid-cols-1 gap-2">
                                {[
                                  { name: 'Zen Bell', url: 'https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3' },
                                  { name: 'Digital Alert', url: 'https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3' },
                                  { name: 'Soft Chime', url: 'https://assets.mixkit.co/active_storage/sfx/2571/2571-preview.mp3' },
                                  { name: 'Birds Chirping', url: 'https://assets.mixkit.co/active_storage/sfx/21/21-preview.mp3' }
                                ].map((sound) => (
                                  <div key={sound.url} className="flex gap-2">
                                    <button
                                      onClick={() => setSelectedAlertSound(sound.url)}
                                      className={cn(
                                        "flex-1 flex items-center justify-between px-4 py-3 rounded-2xl border transition-all",
                                        selectedAlertSound === sound.url 
                                          ? "bg-primary/10 border-primary text-primary" 
                                          : "bg-surface-container-high/50 border-outline-variant/10 text-on-surface-variant hover:bg-surface-container-high"
                                      )}
                                    >
                                      <span className="text-sm font-medium">{sound.name}</span>
                                      {selectedAlertSound === sound.url && <Check size={16} />}
                                    </button>
                                    <button 
                                      onClick={() => {
                                        const audio = new Audio(sound.url);
                                        audio.play().catch(e => {
                                          if (e.name === 'NotAllowedError') return;
                                          console.error("Error playing sound:", e);
                                        });
                                      }}
                                      className="w-12 h-12 rounded-2xl bg-surface-container-high flex items-center justify-center text-on-surface-variant hover:text-primary transition-all"
                                    >
                                      <Play size={16} />
                                    </button>
                                  </div>
                                ))}
                              </div>
                            </div>

                            <div className="flex flex-col gap-2">
                              <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant ml-1">System Test</label>
                              <div className="grid grid-cols-2 gap-3">
                                <button 
                                  onClick={() => {
                                    const newNotification = {
                                      id: Math.random().toString(36).substr(2, 9),
                                      title: 'System Test',
                                      message: 'This is a test notification to verify your settings.',
                                      time: new Date(),
                                      read: false,
                                      type: 'system' as const
                                    };
                                    setNotifications(prev => [newNotification, ...prev]);
                                    playNotificationSound();
                                  }}
                                  className="flex items-center justify-center gap-2 h-12 rounded-2xl bg-primary/10 text-primary text-xs font-bold uppercase tracking-widest hover:bg-primary/20 transition-all"
                                >
                                  <Bell size={14} />
                                  <span>Test Notification</span>
                                </button>
                                <button 
                                  onClick={playNotificationSound}
                                  className="flex items-center justify-center gap-2 h-12 rounded-2xl bg-surface-container-high text-on-surface-variant text-xs font-bold uppercase tracking-widest hover:text-on-surface transition-all"
                                >
                                  <Volume2 size={14} />
                                  <span>Test Sound</span>
                                </button>
                              </div>
                            </div>

                            <div className="flex flex-col gap-2">
                              <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant ml-1">Custom Sound</label>
                              <div className="flex gap-2">
                                <input 
                                  type="text" 
                                  placeholder="Paste audio URL here..."
                                  value={selectedAlertSound.startsWith('data:') ? '' : selectedAlertSound}
                                  onChange={(e) => setSelectedAlertSound(e.target.value)}
                                  className="flex-1 bg-surface-container-high/50 border border-outline-variant/20 rounded-2xl px-4 py-3 text-sm text-on-surface focus:ring-1 focus:ring-primary/20 outline-none"
                                />
                                <label className="cursor-pointer px-4 py-3 rounded-2xl bg-surface-container-high text-on-surface-variant hover:text-on-surface transition-all flex items-center gap-2">
                                  <Paperclip size={16} />
                                  <span className="text-xs font-bold uppercase tracking-widest">Upload</span>
                                  <input 
                                    type="file" 
                                    accept="audio/*" 
                                    className="hidden" 
                                    onChange={(e) => {
                                      const file = e.target.files?.[0];
                                      if (file) {
                                        const reader = new FileReader();
                                        reader.onload = (event) => {
                                          if (event.target?.result) {
                                            setSelectedAlertSound(event.target.result as string);
                                          }
                                        };
                                        reader.readAsDataURL(file);
                                      }
                                    }}
                                  />
                                </label>
                              </div>
                            </div>

                            <button 
                              onClick={playAlertSound}
                              className="w-full py-3 rounded-2xl bg-surface-container-high text-on-surface-variant hover:text-primary hover:bg-primary/10 transition-all flex items-center justify-center gap-2"
                            >
                              <Speaker size={16} />
                              <span className="text-xs font-bold uppercase tracking-widest">Test Sound</span>
                            </button>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      <div className="border-t border-outline-variant/10 pt-6">
                        <div className="flex items-center justify-between">
                          <div className="flex flex-col">
                            <span className="text-sm font-medium text-on-surface">Daily Reminders</span>
                            <span className="text-xs text-on-surface-variant">Receive a gentle nudge for your rituals</span>
                          </div>
                          <button 
                            onClick={() => setIsRemindersEnabled(!isRemindersEnabled)}
                            className={cn("w-12 h-6 rounded-full transition-all relative", isRemindersEnabled ? "bg-primary" : "bg-surface-container-highest")}
                          >
                            <div className={cn("absolute top-1 w-4 h-4 rounded-full bg-white transition-all", isRemindersEnabled ? "right-1" : "left-1")} />
                          </button>
                        </div>
                      </div>

                      <AnimatePresence>
                        {isRemindersEnabled && (
                          <motion.div 
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="flex flex-col gap-2 overflow-hidden"
                          >
                            <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant ml-1">Reminder Time</label>
                            <div className="relative">
                              <input 
                                type="time" 
                                value={reminderTime}
                                onChange={(e) => setReminderTime(e.target.value)}
                                className="w-full bg-surface-container-high/50 border border-outline-variant/20 rounded-2xl px-4 py-3 text-sm text-on-surface focus:ring-1 focus:ring-primary/20 outline-none appearance-none" 
                              />
                            </div>
                            <p className="text-[10px] text-on-surface-variant italic ml-1">Set your preferred time for daily mindfulness prompts.</p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      {activeSession && (
        <div className="fixed bottom-24 left-0 right-0 px-4 lg:px-8 pb-6 pt-2 z-[90] lg:static lg:bottom-auto">
            <motion.div 
              initial={{ y: 100, opacity: 0 }}
              animate={{ 
                y: 0, 
                opacity: 1,
                backgroundColor: activeSession.remaining === 0 ? 'rgba(163, 177, 138, 0.15)' : 'rgba(255, 255, 255, 0.02)',
                borderColor: activeSession.remaining === 0 ? 'rgba(163, 177, 138, 0.3)' : 'rgba(255, 255, 255, 0.1)',
                scale: activeSession.isActive ? [1, 1.005, 1] : 1,
                boxShadow: activeSession.isActive 
                  ? '0 0 20px rgba(163, 177, 138, 0.1)' 
                  : (activeSession.remaining === 0 ? '0 0 30px rgba(163, 177, 138, 0.2)' : '0 20px 50px rgba(0,0,0,0.3)')
              }}
              exit={{ y: 100, opacity: 0 }}
              transition={{
                scale: { duration: 2, repeat: Infinity, ease: "easeInOut" },
                backgroundColor: { duration: 0.5 },
                borderColor: { duration: 0.5 }
              }}
              className="bg-surface-container-high/80 backdrop-blur-2xl border border-outline-variant/20 p-4 rounded-[2rem] flex items-center justify-between gap-8 relative overflow-hidden"
            >
              {activeSession.remaining === 0 && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent pointer-events-none"
                />
              )}
              <div className="flex items-center gap-5 min-w-[240px] z-10">
                <div className={cn(
                  "w-14 h-14 rounded-2xl flex items-center justify-center shadow-inner",
                  activeSession.color || "bg-primary"
                )}>
                  {(() => {
                    const Icon = activeSession.icon || Activity;
                    return <Icon size={28} className="text-on-primary drop-shadow-md" />;
                  })()}
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-lg font-headline font-medium text-on-surface leading-tight">
                    {activeSession.title}
                  </span>
                  <div className="flex items-center gap-2">
                    {/* Removed session status text */}
                    {activeSession.isActive && activeSession.remaining > 0 && activeSession.startTime && (
                      <span className="text-[10px] px-2 py-0.5 bg-primary/10 rounded-full text-primary font-bold">
                        Ends at {new Date(activeSession.startTime + activeSession.duration * 1000).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex-1 max-w-3xl flex flex-col gap-3 z-10">
                <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-[0.2em] text-on-surface-variant/40">
                  <div className="flex items-center gap-2">
                    <motion.span
                      animate={activeSession.isActive ? { opacity: [1, 0.6, 1] } : { opacity: 1 }}
                      transition={{ duration: 1, repeat: Infinity }}
                      className={activeSession.remaining === 0 ? "text-primary" : ""}
                    >
                      {formatTime(activeSession.duration - activeSession.remaining)}
                    </motion.span>
                    {activeSession.remaining > 0 && (
                      <span className="text-primary/60 lowercase tracking-normal font-medium">
                        ({Math.ceil(activeSession.remaining / 60)} min left)
                      </span>
                    )}
                  </div>
                  <span>{formatTime(activeSession.duration)}</span>
                </div>
                <div className="h-1.5 w-full bg-surface-container-highest rounded-full overflow-hidden shadow-inner">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ 
                      width: `${((activeSession.duration - activeSession.remaining) / activeSession.duration) * 100}%`,
                      filter: activeSession.isActive ? ['drop-shadow(0 0 2px rgba(163, 177, 138, 0.3))', 'drop-shadow(0 0 8px rgba(163, 177, 138, 0.6))', 'drop-shadow(0 0 2px rgba(163, 177, 138, 0.3))'] : 'none'
                    }}
                    transition={{
                      width: { duration: 0.5 },
                      filter: { duration: 2, repeat: Infinity, ease: "easeInOut" }
                    }}
                    className="h-full bg-primary"
                  />
                </div>
              </div>

              <div className="flex items-center gap-5 min-w-[240px] justify-end z-10">
                <div className="flex items-center gap-3">
                  <button 
                    onClick={handleResetActiveSession}
                    className="p-3 rounded-full text-on-surface-variant hover:text-on-surface hover:bg-surface-container-highest transition-all"
                    title="Reset Timer"
                  >
                    <RotateCcw size={20} />
                  </button>
                  <button 
                    onClick={handleToggleTimerActive}
                    className={cn(
                      "w-14 h-14 rounded-full flex items-center justify-center transition-all shadow-xl",
                      activeSession.isActive 
                        ? "bg-rose-500/10 text-rose-500 hover:bg-rose-500/20" 
                        : "bg-primary text-on-primary hover:scale-105 active:scale-95 shadow-primary/20"
                    )}
                  >
                    {activeSession.isActive ? <Pause size={28} fill="currentColor" /> : <Play size={28} fill="currentColor" className="ml-1" />}
                  </button>
                </div>
                <button 
                  onClick={handleCloseActiveSession}
                  className="p-3 rounded-full bg-surface-container-highest text-on-surface-variant hover:text-rose-500 transition-all"
                  title="Close Timer"
                >
                  <X size={20} />
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </main>

      {/* Right Sidebar - AI Assistant */}
      <AnimatePresence>
        {(isMobileChatOpen || (typeof window !== 'undefined' && window.innerWidth >= 1024)) && (
          <>
            {isMobileChatOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsMobileChatOpen(false)}
                className="fixed inset-0 bg-background/80 backdrop-blur-sm z-[90] lg:hidden"
              />
            )}
            <motion.aside 
              initial={typeof window !== 'undefined' && window.innerWidth < 1024 ? { x: '100%' } : false}
              animate={{ 
                x: 0,
                width: typeof window !== 'undefined' && window.innerWidth < 1024 ? '100%' : rightSidebarWidth 
              }}
              exit={{ x: '100%' }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className={cn(
                "flex-shrink-0 border-l border-outline-variant/40 bg-surface-container-low/50 backdrop-blur-sm flex flex-col relative z-[100]",
                "fixed inset-y-0 right-0 lg:relative lg:translate-x-0 max-w-[90%] lg:max-w-none ml-auto"
              )}
            >
              {/* Resizer Handle - Hidden on Mobile */}
              <div
                onMouseDown={startResizing}
                className={cn(
                  "hidden lg:block absolute left-0 top-0 bottom-0 w-1 cursor-col-resize hover:bg-primary/30 transition-colors z-50",
                  isResizing && "bg-primary/50"
                )}
              />
              <div className="p-4 flex flex-col h-full">
                <div className="flex flex-col gap-2 mb-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <button 
                        onClick={() => setIsMobileChatOpen(false)}
                        className="lg:hidden p-2 rounded-full hover:bg-surface-container-high transition-colors"
                      >
                        <ChevronLeft size={20} />
                      </button>
                      <h2 className="text-primary font-headline text-base font-extrabold tracking-tight">Habio AI</h2>
                    </div>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => setIsAiSettingsModalOpen(true)}
                        className="w-10 h-10 rounded-full bg-surface-container-highest text-on-surface-variant hover:text-primary transition-all flex items-center justify-center"
                        title="AI Settings"
                      >
                        <Pen size={18} />
                      </button>
                    </div>
                  </div>
                </div>

          {/* Chat Area */}
          <div className="relative flex-grow overflow-hidden flex flex-col">
            <div 
              ref={scrollRef}
              onScroll={handleScroll}
              className="flex-grow flex flex-col gap-5 pb-4 overflow-y-auto"
            >
              <AnimatePresence initial={false}>
                {messages.map((msg) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    className={cn(
                      "flex flex-col gap-1.5 max-w-[92%]",
                      msg.role === 'user' ? "self-end" : "self-start"
                    )}
                  >
                    <div className={cn(
                      "p-3.5 text-[13px] leading-relaxed shadow-2xl",
                      msg.role === 'user' 
                        ? "bg-primary text-on-primary rounded-2xl rounded-tr-none font-medium" 
                        : "bg-surface-container-high/80 text-on-surface rounded-2xl rounded-tl-none border border-outline-variant/10 backdrop-blur-sm"
                    )}>
                      {msg.content.includes('https://docs.google.com/spreadsheets') ? (
                        <div className="flex flex-col gap-3">
                          <p>{msg.content.split('https://')[0]}</p>
                          <a 
                            href={'https://' + msg.content.split('https://')[1].split(' ')[0]} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="flex items-center gap-3 p-3 rounded-xl bg-surface-container-highest border border-outline-variant/20 hover:border-primary/40 transition-all group"
                          >
                            <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center text-green-500">
                              <FileSpreadsheet size={20} />
                            </div>
                            <div className="flex flex-col min-w-0">
                              <span className="text-xs font-bold text-on-surface truncate">Google Sheets Report</span>
                              <span className="text-[10px] text-on-surface-variant truncate">Click to view your progress</span>
                            </div>
                            <ExternalLink size={14} className="ml-auto opacity-40 group-hover:opacity-100 transition-opacity" />
                          </a>
                          {msg.content.split('https://')[1].split(' ').slice(1).join(' ') && (
                            <p>{msg.content.split('https://')[1].split(' ').slice(1).join(' ')}</p>
                          )}
                        </div>
                      ) : (
                        msg.content
                      )}
                    </div>
                  </motion.div>
                ))}
                {isTyping && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="self-start bg-surface-container-high/80 text-on-surface p-3.5 rounded-2xl rounded-tl-none border border-outline-variant/10"
                  >
                    <div className="flex gap-1.5 items-center h-4">
                      <span className="w-1.5 h-1.5 bg-on-surface-variant/40 rounded-full animate-bounce" />
                      <span className="w-1.5 h-1.5 bg-on-surface-variant/40 rounded-full animate-bounce [animation-delay:0.2s]" />
                      <span className="w-1.5 h-1.5 bg-on-surface-variant/40 rounded-full animate-bounce [animation-delay:0.4s]" />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Scroll to Bottom Button */}
            <AnimatePresence>
              {showScrollBottom && (
                <motion.button
                  initial={{ opacity: 0, y: 10, scale: 0.8 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.8 }}
                  onClick={scrollToBottom}
                  className="absolute bottom-4 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-primary text-on-primary shadow-xl hover:scale-110 active:scale-95 transition-all z-10 flex items-center justify-center border border-white/10"
                >
                  <ChevronDown size={16} strokeWidth={3} />
                </motion.button>
              )}
            </AnimatePresence>
          </div>

          {/* Chat Input */}
          <div className="relative mt-auto pt-4 flex flex-col gap-2">
            {/* Suggestion Chips Row */}
            <AnimatePresence>
              {showAiSuggestions && (
                <motion.div 
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 5 }}
                  className="flex items-center gap-1.5 group/chips overflow-hidden"
                >
                  <div className="flex-grow overflow-hidden relative">
                    <div 
                      ref={chipsRef}
                      onMouseDown={handleChipsMouseDown}
                      onMouseLeave={() => setIsDraggingChips(false)}
                      onMouseUp={() => setIsDraggingChips(false)}
                      onMouseMove={handleChipsMouseMove}
                      className={cn(
                        "flex overflow-x-auto gap-1.5 scrollbar-hide flex-nowrap select-none scroll-smooth",
                        isDraggingChips ? "cursor-grabbing" : "cursor-grab"
                      )}
                    >
                      {[
                        { label: 'Analyze my consistency', icon: <TrendingUp size={11} className="text-blue-400" /> },
                        { label: 'Suggest a new ritual', icon: <Sparkles size={11} className="text-blue-400" /> },
                        { label: 'Weekly progress report', icon: <FileSpreadsheet size={11} className="text-blue-400" /> },
                        { label: 'Why did I miss habits?', icon: <BarChart3 size={11} className="text-blue-400" /> },
                        { label: 'Optimize my morning', icon: <Sun size={11} className="text-blue-400" /> },
                        { label: 'Break bad patterns', icon: <Wind size={11} className="text-blue-400" /> },
                        { label: 'Habit stacking tips', icon: <Layers size={11} className="text-blue-400" /> }
                      ].map((chip, i) => (
                        <button 
                          key={i}
                          onClick={() => {
                            if (isDraggingChips) return;
                            setChatInput(chip.label);
                            if (chip.label.includes('report') || chip.label.includes('Analyze')) {
                              setTimeout(() => handleSendMessage(), 100);
                            }
                          }}
                          className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#2f2f2f] border border-transparent text-on-surface hover:bg-[#3f3f3f] transition-all text-[12px] font-medium group whitespace-nowrap shrink-0"
                        >
                          {chip.icon && <span className="opacity-90">{chip.icon}</span>}
                          <span>{chip.label}</span>
                        </button>
                      ))}
                    </div>
                    {/* Dynamic Fade effect */}
                    <div className="absolute right-0 top-0 bottom-0 w-10 bg-gradient-to-l from-surface-container-low to-transparent pointer-events-none z-10" />
                  </div>

                  <div className="flex items-center gap-1 shrink-0 z-20 ml-1">
                    <button 
                      onClick={() => scrollChips('right')}
                      className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-white/10 text-on-surface-variant/80 hover:text-on-surface transition-all active:scale-90"
                      title="Scroll Right"
                    >
                      <ChevronRight size={16} strokeWidth={2.5} />
                    </button>
                    <button 
                      onClick={() => setShowAiSuggestions(false)}
                      className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-white/10 text-on-surface-variant/80 hover:text-on-surface transition-all active:scale-90"
                      title="Dismiss"
                    >
                      <X size={16} strokeWidth={2.5} />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {!showAiSuggestions && (
              <button 
                onClick={() => setShowAiSuggestions(true)}
                className="self-start flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-high/40 border border-outline-variant/10 text-[10px] font-bold text-on-surface-variant hover:text-primary transition-all"
              >
                <Sparkles size={10} />
                Show Suggestions
              </button>
            )}

            {/* Prompt Area Box */}
            <div className="flex flex-col bg-surface-container-high/40 border border-outline-variant/10 rounded-[1.5rem] p-4 focus-within:border-primary/30 focus-within:bg-surface-container-high/60 transition-all shadow-2xl relative">
              <textarea 
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                placeholder="Ask for habit advice, consistency analysis, or a weekly report..."
                rows={3}
                className="bg-transparent border-none focus:ring-0 text-[14px] text-on-surface placeholder:text-on-surface-variant/60 w-full outline-none font-medium resize-none scrollbar-hide"
              />
              
              <div className="flex items-center justify-end gap-2 mt-2">
                <button 
                  onClick={toggleRecording}
                  title={
                    isRecording 
                      ? "Stop recording" 
                      : isInIframe 
                        ? "Voice input (Open in new tab for full support)" 
                        : "Voice input"
                  }
                  className={cn(
                    "p-2.5 rounded-xl transition-all flex items-center justify-center",
                    isRecording 
                      ? "bg-red-500/20 text-red-400 animate-pulse" 
                      : "bg-surface-container-highest/40 text-on-surface-variant/60 hover:text-primary hover:bg-surface-container-highest"
                  )}
                >
                  {isRecording ? <MicOff size={18} /> : <Mic size={18} />}
                </button>
                
                <button 
                  onClick={handleSendMessage}
                  disabled={isTyping || !chatInput.trim()}
                  title="Send message"
                  className={cn(
                    "p-2.5 rounded-xl transition-all flex items-center justify-center",
                    !chatInput.trim() || isTyping
                      ? "bg-surface-container-highest/20 text-on-surface-variant/20 cursor-not-allowed"
                      : "bg-primary/20 text-primary hover:bg-primary hover:text-on-primary shadow-lg shadow-primary/10"
                  )}
                >
                  <ArrowUp size={18} strokeWidth={3} />
                </button>
              </div>
            </div>
          </div>
        </div>
        </motion.aside>
        </>
      )}
      </AnimatePresence>
      {/* Add Habit Modal */}
      <HabitDetailModal 
        isOpen={isHabitDetailModalOpen}
        onClose={() => setIsHabitDetailModalOpen(false)}
        habit={selectedHabitForDetail}
        onEdit={(h) => {
          setHabitToEdit(h);
          setIsAddHabitModalOpen(true);
          setIsHabitDetailModalOpen(false);
        }}
        onArchive={handleArchiveHabit}
        onDelete={handleDeleteHabit}
        onToggle={toggleHabit}
        onStartTimer={(h) => {
          setActiveSession({ 
            habitId: h.id, 
            title: h.name,
            remaining: h.timerDuration || 0, 
            isActive: true, 
            duration: h.timerDuration || 0,
            color: h.color,
            icon: h.icon,
            startTime: Date.now()
          });
          setIsHabitDetailModalOpen(false);
        }}
        logs={habitLogs}
        streak={selectedHabitForDetail ? calculateStreak(selectedHabitForDetail.id) : 0}
        progress={selectedHabitForDetail ? getHabitProgress(selectedHabitForDetail.id) : 0}
      />

      <AddHabitModal 
        isOpen={isAddHabitModalOpen} 
        onClose={() => {
          setIsAddHabitModalOpen(false);
          setHabitToEdit(null);
        }} 
        onAdd={handleAddHabit} 
        habitToEdit={habitToEdit}
      />

      <AddCountdownModal
        isOpen={isAddCountdownModalOpen}
        onClose={() => {
          setIsAddCountdownModalOpen(false);
          setCountdownToEdit(null);
        }}
        onAdd={handleAddCountdown}
        onUpdate={handleUpdateCountdown}
        countdownToEdit={countdownToEdit}
      />

      <AddTimerModal 
        isOpen={isAddTimerModalOpen}
        onClose={() => {
          setIsAddTimerModalOpen(false);
          setTimerToEdit(null);
        }}
        onAdd={handleAddTimer}
        onUpdate={handleUpdateTimer}
        timerToEdit={timerToEdit}
        presets={[
          { title: 'Deep Work', duration: 25 * 60 },
          { title: 'Short Break', duration: 5 * 60 },
          { title: 'Long Break', duration: 15 * 60 },
          { title: 'Meditation', duration: 10 * 60 },
          { title: 'Exercise', duration: 30 * 60 },
          { title: 'Reading', duration: 20 * 60 },
        ]}
      />

      <AnimatePresence>
        {showCompletionModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCompletionModal(null)}
              className="absolute inset-0 bg-surface-container-highest/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-md bg-surface-container-low border border-outline-variant/10 rounded-[2.5rem] p-8 shadow-2xl flex flex-col items-center text-center gap-6"
            >
              <div className={cn("w-20 h-20 rounded-3xl flex items-center justify-center shadow-lg", showCompletionModal.color || "bg-primary/10 text-primary")}>
                {showCompletionModal.icon ? <showCompletionModal.icon size={40} /> : <Trophy size={40} />}
              </div>
              <div className="flex flex-col gap-2">
                <h3 className="text-2xl font-headline font-medium text-on-surface">Session Complete!</h3>
                <p className="text-on-surface-variant">
                  You've completed your focus session for <span className="text-on-surface font-medium">"{showCompletionModal.title}"</span>.
                </p>
              </div>
              <div className="w-full bg-surface-container-high/50 rounded-2xl p-4 flex flex-col gap-1">
                <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Duration</span>
                <span className="text-xl font-headline text-on-surface">
                  {Math.floor(showCompletionModal.duration / 60)} minutes
                </span>
              </div>
              
              <div className="grid grid-cols-2 gap-3 w-full">
                <button 
                  onClick={async () => {
                    const { timerId, habitId, title, duration, color, icon } = showCompletionModal;
                    setActiveSession({
                      timerId,
                      habitId,
                      title,
                      duration,
                      remaining: duration,
                      isActive: true,
                      startTime: Date.now(),
                      color,
                      icon
                    });
                    setShowCompletionModal(null);
                  }}
                  className="flex items-center justify-center gap-2 py-4 rounded-2xl bg-primary text-on-primary font-bold hover:opacity-90 transition-all shadow-lg shadow-primary/20"
                >
                  <Play size={18} fill="currentColor" />
                  Play Again
                </button>
                <button 
                  onClick={async () => {
                    const { timerId, habitId, duration } = showCompletionModal;
                    if (timerId && user) {
                      await updateDoc(doc(db, `users/${user.uid}/timers`, timerId), {
                        remaining: duration,
                        isRunning: false
                      });
                    } else if (habitId && user) {
                      await updateDoc(doc(db, `users/${user.uid}/habits`, habitId), {
                        timerRemaining: duration
                      });
                    }
                    setShowCompletionModal(null);
                  }}
                  className="flex items-center justify-center gap-2 py-4 rounded-2xl bg-surface-container-highest text-on-surface font-bold hover:bg-surface-container-high transition-all border border-outline-variant/10"
                >
                  <RotateCcw size={18} />
                  Reset
                </button>
              </div>
              
              <button 
                onClick={() => setShowCompletionModal(null)}
                className="w-full py-3 text-sm text-on-surface-variant font-medium hover:text-on-surface transition-colors"
              >
                Dismiss
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isAchievementsModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAchievementsModalOpen(false)}
              className="absolute inset-0 bg-surface-container-highest/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-2xl bg-surface-container-low border border-outline-variant/10 rounded-[2.5rem] p-10 shadow-2xl flex flex-col gap-8 overflow-hidden"
            >
              <div className="flex justify-between items-center">
                <div className="flex flex-col gap-1">
                  <h3 className="text-3xl font-headline font-medium text-on-surface">Achievements</h3>
                  <p className="text-on-surface-variant text-sm">Your journey towards mastery and stillness.</p>
                </div>
                <button 
                  onClick={() => setIsAchievementsModalOpen(false)}
                  className="p-2 rounded-full hover:bg-surface-container-high transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-6 max-h-[60vh] overflow-y-auto pr-2 scrollbar-hide">
                {[
                  { name: 'First Step', desc: 'Completed your first good habit', icon: Sprout, target: 1, current: habitLogs.length > 0 ? 1 : 0, color: 'text-primary' },
                  { name: 'Stillness Master', desc: '10 day flow streak', icon: Wind, target: 10, current: overallStreak, color: 'text-secondary' },
                  { name: 'Ritual Devotee', desc: '40 day flow streak', icon: Moon, target: 40, current: overallStreak, color: 'text-primary' },
                  { name: 'Zen Master', desc: '100 day flow streak', icon: Brain, target: 100, current: overallStreak, color: 'text-primary' },
                  { name: 'Knowledge Seeker', desc: '20 days of reading', icon: BookOpen, target: 20, current: 0, color: 'text-on-surface-variant' },
                  { name: 'Clean Lungs', desc: '30 days without smoking', icon: Ban, target: 30, current: 0, color: 'text-on-surface-variant' }
                ].map((m, i) => {
                  const isUnlocked = m.current >= m.target;
                  const progress = Math.min((m.current / m.target) * 100, 100);
                  
                  return (
                    <div key={i} className={cn(
                      "bg-surface-container-high/50 p-6 rounded-[2rem] border border-outline-variant/10 flex flex-col items-center text-center gap-4 transition-all",
                      !isUnlocked && "opacity-60 grayscale-[0.5]"
                    )}>
                      <div className={cn(
                        "w-16 h-16 rounded-full flex items-center justify-center transition-transform",
                        isUnlocked ? m.color + " bg-surface-container-high shadow-lg" : "text-on-surface-variant/30 bg-surface-container-highest"
                      )}>
                        <m.icon size={32} />
                      </div>
                      <div className="flex flex-col gap-1">
                        <h4 className="text-sm font-headline font-medium text-on-surface">{m.name}</h4>
                        <p className="text-[10px] text-on-surface-variant leading-tight">{m.desc}</p>
                      </div>
                      <div className="w-full flex flex-col gap-1.5 mt-2">
                        <div className="h-1 w-full bg-surface-container-highest rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${progress}%` }}
                            className={cn("h-full", isUnlocked ? "bg-primary" : "bg-on-surface-variant/20")}
                          />
                        </div>
                        <span className={cn(
                          "text-[9px] font-bold uppercase tracking-widest",
                          isUnlocked ? "text-primary" : "text-on-surface-variant/40"
                        )}>
                          {isUnlocked ? 'Unlocked' : `${m.current}/${m.target}`}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {isAiSettingsModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAiSettingsModalOpen(false)}
              className="absolute inset-0 bg-background/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-md bg-surface-container rounded-[2.5rem] p-8 shadow-2xl border border-outline-variant/10"
            >
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                    <Settings size={20} />
                  </div>
                  <div>
                    <h3 className="text-xl font-headline font-bold text-on-surface">AI Settings</h3>
                    <p className="text-xs text-on-surface-variant">Customize your mindful guide</p>
                  </div>
                </div>
                <button 
                  onClick={() => setIsAiSettingsModalOpen(false)}
                  className="p-2 rounded-full hover:bg-surface-container-highest transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-6">
                {/* Model Selection */}
                <div className="space-y-3">
                  <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant ml-1">AI Model</label>
                  <div className="grid grid-cols-1 gap-2">
                    {[
                      { id: 'gemini-flash-latest', name: 'Gemini 1.5 Flash', desc: 'Fast & efficient' },
                      { id: 'gemini-pro-latest', name: 'Gemini 1.5 Pro', desc: 'Complex reasoning' },
                      { id: 'gemini-2.0-flash-exp', name: 'Gemini 2.0 Flash', desc: 'Next-gen speed' }
                    ].map(model => (
                      <button
                        key={model.id}
                        onClick={() => setAiModel(model.id)}
                        className={cn(
                          "flex items-center justify-between p-4 rounded-2xl border transition-all text-left",
                          aiModel === model.id 
                            ? "bg-primary/5 border-primary text-on-surface" 
                            : "bg-surface-container-high border-outline-variant/10 text-on-surface-variant hover:border-primary/20"
                        )}
                      >
                        <div>
                          <p className="text-sm font-bold">{model.name}</p>
                          <p className="text-[10px] opacity-60">{model.desc}</p>
                        </div>
                        {aiModel === model.id && <div className="w-2 h-2 rounded-full bg-primary" />}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Personality */}
                <div className="space-y-3">
                  <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant ml-1">Personality</label>
                  <div className="flex gap-2">
                    {['Mindful', 'Analytical', 'Encouraging'].map(p => (
                      <button
                        key={p}
                        onClick={() => setAiPersonality(p)}
                        className={cn(
                          "flex-1 py-2.5 rounded-xl text-xs font-bold transition-all border",
                          aiPersonality === p 
                            ? "bg-primary text-on-primary border-primary" 
                            : "bg-surface-container-high text-on-surface-variant border-outline-variant/10 hover:border-primary/20"
                        )}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Response Style */}
                <div className="space-y-3">
                  <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant ml-1">Response Style</label>
                  <div className="flex gap-2">
                    {['Concise', 'Detailed'].map(s => (
                      <button
                        key={s}
                        onClick={() => setAiResponseLength(s)}
                        className={cn(
                          "flex-1 py-2.5 rounded-xl text-xs font-bold transition-all border",
                          aiResponseLength === s 
                            ? "bg-primary text-on-primary border-primary" 
                            : "bg-surface-container-high text-on-surface-variant border-outline-variant/10 hover:border-primary/20"
                        )}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Proactive Suggestions */}
                <div className="flex items-center justify-between p-4 bg-surface-container-high rounded-2xl border border-outline-variant/10">
                  <div>
                    <p className="text-sm font-bold text-on-surface">Proactive Advice</p>
                    <p className="text-[10px] text-on-surface-variant">AI suggests rituals and steps</p>
                  </div>
                  <button 
                    onClick={() => setIsProactiveEnabled(!isProactiveEnabled)}
                    className={cn(
                      "w-10 h-5 rounded-full transition-all relative",
                      isProactiveEnabled ? "bg-primary" : "bg-surface-container-highest"
                    )}
                  >
                    <div className={cn(
                      "absolute top-1 w-3 h-3 rounded-full bg-white transition-all",
                      isProactiveEnabled ? "right-1" : "left-1"
                    )} />
                  </button>
                </div>

                {/* Clear Chat */}
                <button
                  onClick={() => {
                    handleClearChat();
                    setIsAiSettingsModalOpen(false);
                  }}
                  className="w-full flex items-center justify-center gap-2 p-4 rounded-2xl bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 transition-all text-sm font-bold"
                >
                  <Trash2 size={16} />
                  Clear Chat History
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Bottom Navigation for Mobile */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-[100] bg-surface-container-high/80 backdrop-blur-xl border-t border-outline-variant/10 px-4 pb-6 pt-3">
        <div className="flex items-center justify-between max-w-md mx-auto">
          {[
            { name: 'Home', icon: Home },
            { name: 'Habits', icon: CheckCircle2 },
            { name: 'Countdown', icon: Hourglass },
            { name: 'Timer', icon: Timer },
          ].map((item) => (
            <button
              key={item.name}
              onClick={() => setActiveTab(item.name)}
              className={cn(
                "flex flex-col items-center gap-1 transition-all",
                activeTab === item.name ? "text-primary" : "text-on-surface-variant"
              )}
            >
              <item.icon size={24} className={activeTab === item.name ? "fill-current" : ""} />
              <span className="text-[10px] font-bold uppercase tracking-tighter">{item.name}</span>
            </button>
          ))}
          <button
            onClick={() => setIsBottomNavMoreOpen(true)}
            className={cn(
              "flex flex-col items-center gap-1 transition-all",
              isBottomNavMoreOpen ? "text-primary" : "text-on-surface-variant"
            )}
          >
            <MoreHorizontal size={24} />
            <span className="text-[10px] font-bold uppercase tracking-tighter">More</span>
          </button>
        </div>
      </div>

      {/* More Menu Overlay */}
      <AnimatePresence>
        {isBottomNavMoreOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsBottomNavMoreOpen(false)}
              className="fixed inset-0 bg-background/80 backdrop-blur-sm z-[110] lg:hidden"
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed bottom-0 left-0 right-0 z-[120] bg-surface-container-high rounded-t-[2.5rem] p-8 lg:hidden shadow-2xl border-t border-outline-variant/10"
            >
              <div className="flex flex-col gap-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-headline font-medium text-on-surface">Menu</h3>
                  <button 
                    onClick={() => setIsBottomNavMoreOpen(false)}
                    className="p-2 rounded-full bg-surface-container-highest text-on-surface-variant"
                  >
                    <X size={20} />
                  </button>
                </div>
                
                <div className="grid grid-cols-3 gap-4">
                  {[
                    { name: 'Home', icon: Home },
                    { name: 'Habits', icon: CheckCircle2 },
                    { name: 'Countdown', icon: Hourglass },
                    { name: 'Timer', icon: Timer },
                    { name: 'Progress', icon: Activity },
                    { name: 'Settings', icon: Settings },
                    { name: 'AI Chat', icon: MessageCircle, action: () => setIsMobileChatOpen(true) },
                    { name: 'New Habit', icon: Plus, action: () => setIsAddHabitModalOpen(true) },
                  ].map((item) => (
                    <button
                      key={item.name}
                      onClick={() => {
                        if (item.action) {
                          item.action();
                        } else {
                          setActiveTab(item.name);
                        }
                        setIsBottomNavMoreOpen(false);
                      }}
                      className={cn(
                        "flex flex-col items-center gap-3 p-4 rounded-2xl transition-all",
                        activeTab === item.name ? "bg-primary/10 text-primary" : "bg-surface-container-low text-on-surface-variant hover:text-on-surface"
                      )}
                    >
                      <item.icon size={24} />
                      <span className="text-xs font-bold">{item.name}</span>
                    </button>
                  ))}
                </div>

                <div className="h-px bg-outline-variant/10 my-2" />
                
                <button 
                  onClick={() => {
                    signOut(auth);
                    setIsBottomNavMoreOpen(false);
                  }}
                  className="flex items-center gap-4 p-4 rounded-2xl bg-rose-500/10 text-rose-500 font-bold"
                >
                  <LogOut size={20} />
                  <span>Sign Out</span>
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

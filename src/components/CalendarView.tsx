import React, { useState } from 'react';
import { cn } from '../lib/utils';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Habit } from '../types';

interface CalendarViewProps {
  className?: string;
  logs: any[];
  habits: Habit[];
  onSelectDate?: (date: Date) => void;
  selectedDate?: Date;
}

const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function CalendarView({ className, logs, habits, onSelectDate, selectedDate: activeDate }: CalendarViewProps) {
  const [viewDate, setViewDate] = useState(new Date());
  
  const monthName = viewDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  
  // Calculate days in month
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = new Date(year, month, 1).getDay();

  const getLocalDateString = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const getCompletionLevel = (day: number) => {
    if (habits.length === 0) return 0;
    
    const date = new Date(year, month, day);
    const dateStr = getLocalDateString(date);
    
    const completedCount = habits.filter(h => 
      logs.some(log => log.habitId === h.id && log.date === dateStr)
    ).length;
    
    const ratio = completedCount / habits.length;
    if (ratio === 0) return 0;
    if (ratio < 0.5) return 1;
    if (ratio < 1) return 2;
    return 3;
  };

  const handlePrevMonth = () => {
    setViewDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setViewDate(new Date(year, month + 1, 1));
  };

  const renderDays = () => {
    const days = [];
    
    // Add empty slots for days before the first day of the month
    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push(<div key={`empty-${i}`} className="h-16 md:h-24 border-b border-r border-outline-variant/10" />);
    }

    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const completionLevel = getCompletionLevel(day);
      const date = new Date(year, month, day);
      const isSelected = activeDate && date.toDateString() === activeDate.toDateString();
      const isToday = date.toDateString() === new Date().toDateString();
      
      days.push(
        <div 
          key={day} 
          onClick={() => onSelectDate?.(date)}
          className={cn(
            "h-16 md:h-24 border-b border-r border-outline-variant/10 p-2 flex flex-col gap-1 transition-colors group cursor-pointer relative",
            isSelected ? "bg-primary/5" : "hover:bg-surface-container-high/30"
          )}
        >
          <span className={cn(
            "text-xs font-bold",
            isToday ? "text-primary" : "text-on-surface-variant/60",
            isSelected && "text-primary"
          )}>
            {day}
            {isToday && <span className="ml-1 text-[8px] opacity-60">(Today)</span>}
          </span>
          
          <div className="flex flex-wrap gap-1 mt-auto">
            {Array.from({ length: 3 }).map((_, i) => (
              <div 
                key={i}
                className={cn(
                  "w-1.5 h-1.5 rounded-full transition-all duration-500",
                  i < completionLevel 
                    ? "bg-primary scale-110 shadow-[0_0_8px_rgba(255,255,255,0.3)]" 
                    : "bg-outline-variant/20"
                )}
              />
            ))}
          </div>
          
          {isSelected && (
            <div className="absolute inset-0 border-2 border-primary/20 pointer-events-none rounded-sm" />
          )}
        </div>
      );
    }

    return days;
  };

  return (
    <div className={cn("flex flex-col gap-6", className)}>
      <div className="flex items-center justify-between px-1">
        <div className="flex flex-col gap-1">
          <h3 className="text-primary font-headline text-2xl font-extrabold tracking-tight">{monthName}</h3>
          <p className="text-on-surface-variant text-sm font-medium">Monthly completion overview</p>
        </div>
        
        <div className="flex gap-2">
          <button 
            onClick={handlePrevMonth}
            className="p-2 rounded-full bg-surface-container-high border border-outline-variant/20 text-on-surface-variant hover:text-primary transition-all cursor-pointer"
          >
            <ChevronLeft size={20} />
          </button>
          <button 
            onClick={handleNextMonth}
            className="p-2 rounded-full bg-surface-container-high border border-outline-variant/20 text-on-surface-variant hover:text-primary transition-all cursor-pointer"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      <div className="bg-surface-container-low rounded-2xl border border-outline-variant/10 overflow-hidden shadow-2xl">
        <div className="grid grid-cols-7 border-b border-outline-variant/10">
          {daysOfWeek.map(day => (
            <div key={day} className="py-3 text-center border-r border-outline-variant/10 last:border-r-0">
              <span className="text-[10px] font-black text-on-surface-variant uppercase tracking-widest">{day}</span>
            </div>
          ))}
        </div>
        
        <div className="grid grid-cols-7">
          {renderDays()}
        </div>
      </div>

      <div className="flex items-center gap-6 px-2 py-4 bg-surface-container-high/20 rounded-xl border border-outline-variant/10">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-outline-variant/20" />
          <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">No Habits</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-primary opacity-30" />
          <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">Partial</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-primary" />
          <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">Completed</span>
        </div>
      </div>
    </div>
  );
}

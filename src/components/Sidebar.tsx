import React, { useState, useEffect } from 'react';
import { useAppStore } from '../store/useAppStore';
import { TimerMode } from '../types';
import { Clock, Timer, Coffee, Repeat, Maximize, Volume2, VolumeX, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { cn } from '../utils/cn';

const modes: { id: TimerMode; label: string; icon: React.ElementType }[] = [
  { id: 'stopwatch', label: 'Stopwatch', icon: Clock },
  { id: 'timer', label: 'Timer', icon: Timer },
  { id: 'pomodoro', label: 'Pomodoro', icon: Coffee },
  { id: 'interval', label: 'Interval', icon: Repeat },
];

export default function Sidebar() {
  const { activeMode, setActiveMode, setFocusMode, isMuted, setMuted } = useAppStore();
  const [isCollapsed, setIsCollapsed] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1024) {
        setIsCollapsed(true);
      } else {
        setIsCollapsed(false);
      }
    };
    handleResize(); // Initial setup
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <aside className={cn(
      "border-r border-[#1e1e24] bg-[#0c0c0e] flex flex-col justify-between hidden md:flex relative pb-4 transition-all duration-300 z-30 shrink-0",
      isCollapsed ? "w-[88px]" : "w-[280px]"
    )}>
      <div className="absolute inset-y-0 right-0 w-px bg-gradient-to-b from-transparent via-[#2a2a35] to-transparent" />
      
      <button 
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute -right-3.5 top-8 w-7 h-7 bg-[#1e1e24] border border-white/10 rounded-full flex items-center justify-center text-neutral-400 hover:text-white transition-colors z-20 shadow-lg"
      >
        {isCollapsed ? <PanelLeftOpen size={14} /> : <PanelLeftClose size={14} />}
      </button>

      <div className="p-8 pb-4" style={{ padding: isCollapsed ? '2rem 1rem' : '2rem' }}>
        <div className={cn("flex items-center text-white/90 mb-10 select-none", isCollapsed ? "justify-center" : "gap-3")}>
          <div className="w-8 h-8 shrink-0 rounded-lg bg-indigo-500 flex items-center justify-center shadow-[0_0_20px_rgba(99,102,241,0.2)] ring-1 ring-white/10">
             <Clock className="w-4 h-4 text-white" />
          </div>
          {!isCollapsed && <h1 className="text-[14px] tracking-[0.2em] font-medium uppercase">Chrono</h1>}
        </div>
        
        <nav className="space-y-1.5 relative">
          {modes.map((m) => {
            const Icon = m.icon;
            const isActive = activeMode === m.id;
            return (
              <button
                key={m.id}
                onClick={() => setActiveMode(m.id)}
                className={cn(
                  "w-full flex items-center rounded-xl text-sm transition-all relative overflow-hidden group",
                  isCollapsed ? "justify-center p-3" : "gap-4 px-4 py-3.5",
                  isActive 
                    ? "text-indigo-50 bg-indigo-500/10 shadow-inner ring-1 ring-indigo-500/20" 
                    : "text-neutral-500 hover:text-neutral-300 hover:bg-white/[0.03]"
                )}
              >
                {isActive && (
                  <div className={cn("absolute left-0 top-1/2 -translate-y-1/2 w-1 bg-indigo-500 rounded-r-full", isCollapsed ? "h-6" : "h-8")} />
                )}
                <Icon size={18} className={cn("shrink-0 transition-colors", isActive ? "text-indigo-400" : "text-neutral-600 group-hover:text-neutral-400")} />
                {!isCollapsed && <span className="font-medium tracking-wide whitespace-nowrap">{m.label}</span>}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="px-6 space-y-1" style={{ padding: isCollapsed ? '0 1rem' : '0 1.5rem' }}>
        <button
          onClick={() => setFocusMode(true)}
          className={cn(
            "w-full flex items-center rounded-xl text-sm text-neutral-500 hover:text-neutral-300 transition-all hover:bg-white/[0.03]",
            isCollapsed ? "justify-center p-3" : "gap-4 px-4 py-3"
          )}
          title="Focus Mode"
        >
          <Maximize size={18} className="shrink-0 text-neutral-600" />
          {!isCollapsed && <span className="font-medium tracking-wide whitespace-nowrap">Focus Mode</span>}
        </button>
        <button
          onClick={() => setMuted(!isMuted)}
          className={cn(
            "w-full flex items-center rounded-xl text-sm text-neutral-500 hover:text-neutral-300 transition-all hover:bg-white/[0.03]",
            isCollapsed ? "justify-center p-3" : "gap-4 px-4 py-3"
          )}
          title={isMuted ? 'Unmute' : 'Mute'}
        >
          {isMuted ? <VolumeX size={18} className="shrink-0 text-neutral-600" /> : <Volume2 size={18} className="shrink-0 text-neutral-600" />}
          {!isCollapsed && <span className="font-medium tracking-wide whitespace-nowrap">{isMuted ? 'Unmute' : 'Mute'}</span>}
        </button>
      </div>
    </aside>
  );
}

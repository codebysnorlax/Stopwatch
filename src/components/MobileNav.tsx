import React from 'react';
import { useAppStore } from '../store/useAppStore';
import { Clock, Timer, Coffee, Repeat, Maximize } from 'lucide-react';
import { cn } from '../utils/cn';

export default function MobileNav() {
  const { activeMode, setActiveMode, setFocusMode } = useAppStore();

  const navItems = [
    { id: 'stopwatch', icon: Clock },
    { id: 'timer', icon: Timer },
    { id: 'pomodoro', icon: Coffee },
    { id: 'interval', icon: Repeat },
  ] as const;

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 md:hidden flex items-center gap-1.5 bg-transparent backdrop-blur-2xl p-2 rounded-[2rem] border border-white/10 shadow-2xl z-50">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeMode === item.id;
        return (
          <button
            key={item.id}
            onClick={() => setActiveMode(item.id as any)}
            className={cn(
              "p-3.5 rounded-full transition-all relative flex items-center justify-center",
              isActive ? "text-white bg-white/[0.12] shadow-inner" : "text-neutral-500 hover:text-neutral-300 hover:bg-white/[0.04]"
            )}
          >
            <Icon size={20} className={cn("relative z-10")} />
          </button>
        );
      })}
      <div className="w-[1px] h-8 bg-white/[0.08] mx-1" />
      <button
        onClick={() => setFocusMode(true)}
        className="p-3.5 rounded-full text-neutral-500 hover:text-neutral-300 transition-all hover:bg-white/[0.04]"
      >
        <Maximize size={20} />
      </button>
    </div>
  );
}

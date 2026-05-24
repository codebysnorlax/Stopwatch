import React, { useEffect, useRef } from 'react';
import { formatTime } from '../utils/formatTime';
import { cn } from '../utils/cn';
import gsap from 'gsap';

interface TimeDisplayProps {
  timeMs: number;
  showMs?: boolean;
  className?: string;
}

export default function TimeDisplay({ timeMs, showMs = true, className }: TimeDisplayProps) {
  const timeStr = formatTime(timeMs, showMs);
  const parts = timeStr.split('.');
  const mainTime = parts[0];
  const msPart = parts[1];
  
  const isLong = mainTime.length > 5;

  return (
    <div className={cn("font-mono tracking-tighter tabular-nums flex items-baseline justify-center", className)}>
      <span className={cn(
        "font-light leading-none text-white drop-shadow-sm transition-all duration-300",
        isLong ? "text-[clamp(2.5rem,7vw,4.5rem)]" : "text-[clamp(3.5rem,10vw,6.5rem)]"
      )}>
        {mainTime}
      </span>
      {showMs && msPart !== undefined && (
        <span className={cn(
          "font-light leading-none text-white/30 ml-2 transition-all duration-300",
          isLong ? "text-[clamp(1.5rem,3vw,2.5rem)]" : "text-[clamp(1.5rem,4vw,3rem)]"
        )}>
          .{msPart}
        </span>
      )}
    </div>
  );
}

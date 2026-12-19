import React from 'react';
import { Clock } from 'lucide-react';

const Timer = ({ formatTime, timeRemaining }) => {
  const isCritical = timeRemaining < 60;
  const isWarning = !isCritical && timeRemaining < 300;

  const toneClasses = isCritical
    ? 'bg-red-50 border-red-300 text-red-700 timer-danger-pulse'
    : isWarning
    ? 'bg-amber-50 border-amber-300 text-amber-800'
    : 'bg-white border-slate-200 text-slate-800';

  return (
    <div
      className={`flex items-center space-x-2.5 px-3.5 py-2 rounded-lg border transition-colors duration-200 ${toneClasses}`}
    >
      <Clock className={`h-4 w-4 shrink-0 ${isCritical ? 'animate-pulse text-red-600' : isWarning ? 'text-amber-600' : 'text-[#004f90]'}`} />
      <div className="flex flex-col">
        <span className="text-[10px] font-medium text-slate-500 leading-none">
          Time left
        </span>
        <span className="text-base font-mono font-semibold tabular-nums leading-none mt-1">
          {formatTime()}
        </span>
      </div>
    </div>
  );
};

export default Timer;

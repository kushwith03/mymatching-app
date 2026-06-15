import { Clock } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface DateTimePickerTimeProps {
  hours: number[];
  minutes: number[];
  selectedHour: number;
  selectedMinute: number;
  amPm: 'AM' | 'PM';
  onHourSelect: (h: number) => void;
  onMinuteSelect: (m: number) => void;
  onAmPmSelect: (period: 'AM' | 'PM') => void;
}

export function DateTimePickerTime({
  hours,
  minutes,
  selectedHour,
  selectedMinute,
  amPm,
  onHourSelect,
  onMinuteSelect,
  onAmPmSelect
}: DateTimePickerTimeProps) {
  return (
    <div className="pt-6 border-t border-gray-100 space-y-6">
      <div className="flex items-center gap-3 text-[#064E3B]">
        <Clock size={18} />
        <h4 className="text-xs font-black uppercase tracking-widest">Time Schedule</h4>
      </div>
      
      <div className="grid grid-cols-3 gap-4">
        {/* Hours */}
        <div className="space-y-2">
          <label className="block text-[9px] font-bold text-gray-400 uppercase text-center tracking-widest">Hour</label>
          <div className="h-32 overflow-y-auto hidden-scrollbar snap-y snap-mandatory bg-gray-50 rounded-xl border border-gray-100 p-1 relative">
            {hours.map(h => (
              <button
                type="button"
                key={h}
                onClick={() => onHourSelect(h)}
                className={cn(
                  "w-full py-2 text-sm font-bold rounded-lg snap-center transition-colors",
                  selectedHour === h ? "bg-white text-[#064E3B] shadow-sm border border-gray-100" : "text-gray-500 hover:bg-gray-100"
                )}
              >
                {h.toString().padStart(2, '0')}
              </button>
            ))}
          </div>
        </div>

        {/* Minutes */}
        <div className="space-y-2">
          <label className="block text-[9px] font-bold text-gray-400 uppercase text-center tracking-widest">Minute</label>
          <div className="h-32 overflow-y-auto hidden-scrollbar snap-y snap-mandatory bg-gray-50 rounded-xl border border-gray-100 p-1 relative">
            {minutes.map(m => (
              <button
                type="button"
                key={m}
                onClick={() => onMinuteSelect(m)}
                className={cn(
                  "w-full py-2 text-sm font-bold rounded-lg snap-center transition-colors",
                  selectedMinute === m ? "bg-white text-[#064E3B] shadow-sm border border-gray-100" : "text-gray-500 hover:bg-gray-100"
                )}
              >
                {m.toString().padStart(2, '0')}
              </button>
            ))}
          </div>
        </div>

        {/* AM/PM */}
        <div className="space-y-2">
          <label className="block text-[9px] font-bold text-gray-400 uppercase text-center tracking-widest">Period</label>
          <div className="h-32 flex flex-col gap-2 p-1">
            {(['AM', 'PM'] as const).map(period => (
              <button
                type="button"
                key={period}
                onClick={() => onAmPmSelect(period)}
                className={cn(
                  "flex-1 w-full text-sm font-bold rounded-xl transition-all",
                  amPm === period 
                    ? "bg-[#064E3B] text-white shadow-md shadow-[#064E3B]/20" 
                    : "bg-gray-50 text-gray-500 border border-gray-100 hover:bg-gray-100"
                )}
              >
                {period}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

import { Clock } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface DateTimePickerTimeProps {
  hours: number[];
  minutes: number[];
  selectedHour: number | null;
  selectedMinute: number | null;
  amPm: "AM" | "PM";
  onHourSelect: (h: number) => void;
  onMinuteSelect: (m: number) => void;
  onAmPmSelect: (period: "AM" | "PM") => void;
  selectedDate: Date;
}

import { isToday, getHours, getMinutes } from "date-fns";

export function DateTimePickerTime({
  hours,
  minutes,
  selectedHour,
  selectedMinute,
  amPm,
  onHourSelect,
  onMinuteSelect,
  onAmPmSelect,
  selectedDate,
}: DateTimePickerTimeProps) {
  const isCurrentDay = isToday(selectedDate);
  const currentHour24 = getHours(new Date());
  const currentMinute = getMinutes(new Date());

  const isHourDisabled = (h: number, period: "AM" | "PM") => {
    if (!isCurrentDay) return false;
    let h24 = h;
    if (period === "PM" && h !== 12) h24 += 12;
    if (period === "AM" && h === 12) h24 = 0;
    return h24 < currentHour24;
  };

  const isMinuteDisabled = (m: number) => {
    if (!isCurrentDay) return false;
    if (selectedHour === null) return false;
    let h24 = selectedHour;
    if (amPm === "PM" && selectedHour !== 12) h24 += 12;
    if (amPm === "AM" && selectedHour === 12) h24 = 0;

    if (h24 < currentHour24) return true;
    if (h24 === currentHour24 && m < currentMinute) return true;
    return false;
  };

  const isPeriodDisabled = (period: "AM" | "PM") => {
    if (!isCurrentDay) return false;
    // If it's PM now, AM is fully disabled
    if (period === "AM" && currentHour24 >= 12) return true;
    return false;
  };
  return (
    <div className="pt-6 border-t border-gray-100 space-y-6">
      <div className="flex items-center gap-3 text-[#064E3B]">
        <Clock size={18} />
        <h4 className="text-xs font-black uppercase tracking-widest">
          Time Schedule
        </h4>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {/* Hours */}
        <div className="space-y-2">
          <label className="block text-[9px] font-bold text-gray-400 uppercase text-center tracking-widest">
            Hour
          </label>
          <div className="h-32 overflow-y-auto hidden-scrollbar snap-y snap-mandatory bg-gray-50 rounded-xl border border-gray-100 p-1 relative">
            {hours.map((h) => {
              const disabled = isHourDisabled(h, amPm);
              return (
                <button
                  type="button"
                  key={h}
                  disabled={disabled}
                  onClick={() => onHourSelect(h)}
                  className={cn(
                    "w-full py-2 text-sm font-bold rounded-lg snap-center transition-colors",
                    selectedHour === h
                      ? "bg-white text-[#064E3B] shadow-sm border border-gray-100"
                      : "text-gray-500 hover:bg-gray-100",
                    disabled &&
                      "opacity-30 cursor-not-allowed hover:bg-transparent",
                  )}
                >
                  {h.toString().padStart(2, "0")}
                </button>
              );
            })}
          </div>
        </div>

        {/* Minutes */}
        <div className="space-y-2">
          <label className="block text-[9px] font-bold text-gray-400 uppercase text-center tracking-widest">
            Minute
          </label>
          <div className="h-32 overflow-y-auto hidden-scrollbar snap-y snap-mandatory bg-gray-50 rounded-xl border border-gray-100 p-1 relative">
            {minutes.map((m) => {
              const disabled = isMinuteDisabled(m);
              return (
                <button
                  type="button"
                  key={m}
                  disabled={disabled}
                  onClick={() => onMinuteSelect(m)}
                  className={cn(
                    "w-full py-2 text-sm font-bold rounded-lg snap-center transition-colors",
                    selectedMinute === m
                      ? "bg-white text-[#064E3B] shadow-sm border border-gray-100"
                      : "text-gray-500 hover:bg-gray-100",
                    disabled &&
                      "opacity-30 cursor-not-allowed hover:bg-transparent",
                  )}
                >
                  {m.toString().padStart(2, "0")}
                </button>
              );
            })}
          </div>
        </div>

        {/* AM/PM */}
        <div className="space-y-2">
          <label className="block text-[9px] font-bold text-gray-400 uppercase text-center tracking-widest">
            Period
          </label>
          <div className="h-32 flex flex-col gap-2 p-1">
            {(["AM", "PM"] as const).map((period) => {
              const disabled = isPeriodDisabled(period);
              return (
                <button
                  type="button"
                  key={period}
                  disabled={disabled}
                  onClick={() => onAmPmSelect(period)}
                  className={cn(
                    "flex-1 w-full text-sm font-bold rounded-xl transition-all",
                    amPm === period
                      ? "bg-[#064E3B] text-white shadow-md shadow-[#064E3B]/20"
                      : "bg-gray-50 text-gray-500 border border-gray-100 hover:bg-gray-100",
                    disabled &&
                      "opacity-30 cursor-not-allowed hover:bg-gray-50",
                  )}
                >
                  {period}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

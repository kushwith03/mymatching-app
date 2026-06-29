import {
  format,
  isSameMonth,
  isSameDay,
  isToday,
  startOfMonth,
  addMonths,
  subMonths,
  isBefore,
  startOfDay,
} from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface DateTimePickerCalendarProps {
  currentMonth: Date;
  selectedDate: Date;
  weekDays: string[];
  calendarDays: Date[];
  onMonthChange: (date: Date) => void;
  onDateSelect: (date: Date) => void;
}

export function DateTimePickerCalendar({
  currentMonth,
  selectedDate,
  weekDays,
  calendarDays,
  onMonthChange,
  onDateSelect,
}: DateTimePickerCalendarProps) {
  const nextMonth = () => onMonthChange(addMonths(currentMonth, 1));
  const prevMonth = () => onMonthChange(subMonths(currentMonth, 1));

  const today = startOfDay(new Date());

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-bold text-gray-900 uppercase tracking-widest">
          {format(currentMonth, "MMMM yyyy")}
        </h4>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={prevMonth}
            disabled={isBefore(subMonths(currentMonth, 1), startOfMonth(today))}
            className="p-2 border border-gray-100 rounded-lg hover:bg-gray-50 text-gray-600 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <ChevronLeft size={16} />
          </button>
          <button
            type="button"
            onClick={nextMonth}
            className="p-2 border border-gray-100 rounded-lg hover:bg-gray-50 text-gray-600 transition-colors"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-y-2 gap-x-1 text-center">
        {weekDays.map((day) => (
          <div
            key={day}
            className="text-[10px] font-black text-gray-400 uppercase py-2"
          >
            {day}
          </div>
        ))}

        {calendarDays.map((day, idx) => {
          const isSelected = isSameDay(day, selectedDate);
          const isCurrentMonth = isSameMonth(day, currentMonth);
          const isTodayDate = isToday(day);
          const isPastDate = isBefore(day, today);

          return (
            <button
              type="button"
              key={idx}
              disabled={isPastDate}
              onClick={() => {
                onDateSelect(day);
                if (!isSameMonth(day, currentMonth)) {
                  onMonthChange(startOfMonth(day));
                }
              }}
              className={cn(
                "h-10 w-full rounded-xl flex items-center justify-center text-sm font-bold transition-all duration-200",
                !isCurrentMonth && "text-gray-300",
                isCurrentMonth &&
                  !isSelected &&
                  "text-gray-700 hover:bg-gray-50",
                isTodayDate && !isSelected && "bg-[#064E3B]/5 text-[#064E3B]",
                isSelected &&
                  "bg-[#064E3B] text-white shadow-lg shadow-[#064E3B]/20 scale-105",
                isPastDate &&
                  "opacity-30 cursor-not-allowed hover:bg-transparent",
              )}
            >
              {format(day, "d")}
            </button>
          );
        })}
      </div>
    </div>
  );
}

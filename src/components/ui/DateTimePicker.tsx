import { useState, useEffect } from "react";
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  getHours,
  getMinutes,
  startOfWeek,
  endOfWeek,
  setHours,
  setMinutes,
} from "date-fns";
import { Calendar as CalendarIcon, X } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { DateTimePickerCalendar } from "./DateTimePickerCalendar";
import { DateTimePickerTime } from "./DateTimePickerTime";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface DateTimePickerProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export default function DateTimePicker({
  value,
  onChange,
  placeholder = "Select Date & Time",
}: DateTimePickerProps) {
  const [isOpen, setIsOpen] = useState(false);

  // Parse initial value or use current date
  const initialDate = value ? new Date(value) : new Date();

  const [selectedDate, setSelectedDate] = useState<Date>(initialDate);
  const [currentMonth, setCurrentMonth] = useState<Date>(
    startOfMonth(initialDate),
  );

  // Ensure we format the hour to 12-hour format for the UI state
  const currentHour24 = getHours(initialDate);
  const initialHour12 = currentHour24 % 12 || 12;
  const initialAmPm = currentHour24 >= 12 ? "PM" : "AM";

  const [selectedHour, setSelectedHour] = useState<number | null>(
    value ? initialHour12 : null,
  );
  const [selectedMinute, setSelectedMinute] = useState<number | null>(
    value ? getMinutes(initialDate) : null,
  );
  const [amPm, setAmPm] = useState<"AM" | "PM">(initialAmPm);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    if (selectedHour !== null && selectedMinute !== null) {
      setError("");
    }
  }, [selectedHour, selectedMinute]);

  // Sync state if external value changes (and we are closed)
  useEffect(() => {
    if (!isOpen && value) {
      const d = new Date(value);
      setSelectedDate(d);
      setCurrentMonth(startOfMonth(d));

      const h24 = getHours(d);
      setSelectedHour(h24 % 12 || 12);
      setSelectedMinute(getMinutes(d));
      setAmPm(h24 >= 12 ? "PM" : "AM");
    }
  }, [value, isOpen]);

  // Generate calendar days
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);

  const calendarDays = eachDayOfInterval({ start: startDate, end: endDate });
  const weekDays = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

  // Time arrays
  const hours = Array.from({ length: 12 }, (_, i) => i + 1);
  const minutes = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];

  const handleConfirm = () => {
    if (selectedHour === null || selectedMinute === null) {
      setError("Please select both an hour and a minute to continue.");
      return;
    }
    setError("");

    // Construct final date object
    let h24 = selectedHour;
    if (amPm === "PM" && h24 !== 12) h24 += 12;
    if (amPm === "AM" && h24 === 12) h24 = 0;

    const finalDate = setMinutes(setHours(selectedDate, h24), selectedMinute);

    // We adjust for local timezone to ensure format like YYYY-MM-DDThh:mm is preserved properly for standard forms
    // But since the API accepts ISO string or native Date string, we send ISO.
    onChange(finalDate.toISOString());
    setIsOpen(false);
  };

  return (
    <>
      {/* Trigger Button */}
      <div
        onClick={() => setIsOpen(true)}
        className={cn(
          "w-full px-4 py-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between",
          "hover:border-[#064E3B] hover:ring-2 hover:ring-[#064E3B]/10",
          value ? "bg-white border-gray-200" : "bg-white border-gray-100",
          isOpen ? "ring-4 ring-[#064E3B]/5 border-[#064E3B]" : "",
        )}
      >
        <div className="flex items-center gap-3 truncate">
          <CalendarIcon
            className={cn(
              "shrink-0",
              value ? "text-[#064E3B]" : "text-gray-400",
            )}
            size={18}
          />
          <span
            className={cn(
              "font-bold text-sm truncate",
              value ? "text-gray-900" : "text-gray-400",
            )}
          >
            {value
              ? format(new Date(value), "MMM d, yyyy • h:mm a")
              : placeholder}
          </span>
        </div>
      </div>

      {/* Modal Overlay */}
      {isOpen && (
        <div className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-gray-900/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-white rounded-t-[32px] sm:rounded-[32px] shadow-2xl flex flex-col max-h-[90vh] animate-in slide-in-from-bottom-8 sm:slide-in-from-bottom-0 sm:zoom-in-95 duration-300">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-100 shrink-0">
              <div className="space-y-1">
                <h3 className="text-lg font-black uppercase tracking-tight text-gray-900">
                  Select Date & Time
                </h3>
                <p className="text-[10px] font-bold text-[#064E3B] uppercase tracking-widest opacity-60">
                  Intent Scheduling
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-2 bg-gray-50 hover:bg-gray-100 rounded-full text-gray-400 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="p-6 overflow-y-auto space-y-8 flex-1">
              {/* Calendar Section */}
              <DateTimePickerCalendar
                currentMonth={currentMonth}
                selectedDate={selectedDate}
                weekDays={weekDays}
                calendarDays={calendarDays}
                onMonthChange={setCurrentMonth}
                onDateSelect={setSelectedDate}
              />

              <DateTimePickerTime
                hours={hours}
                minutes={minutes}
                selectedHour={selectedHour}
                selectedMinute={selectedMinute}
                amPm={amPm}
                selectedDate={selectedDate}
                onHourSelect={setSelectedHour}
                onMinuteSelect={setSelectedMinute}
                onAmPmSelect={setAmPm}
              />
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-gray-100 bg-gray-50/50 rounded-b-[32px] shrink-0 space-y-4">
              {error && (
                <p className="text-red-500 text-[11px] font-semibold text-center animate-in fade-in slide-in-from-bottom-2 duration-200">
                  {error}
                </p>
              )}
              <button
                type="button"
                onClick={handleConfirm}
                className="w-full bg-[#064E3B] text-white py-4 rounded-[16px] font-black shadow-lg hover:bg-[#043d2e] transition-all text-sm uppercase tracking-[0.15em]"
              >
                Confirm Schedule
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Internal CSS for hiding scrollbars but keeping functionality */}
      <style>{`
        .hidden-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .hidden-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </>
  );
}

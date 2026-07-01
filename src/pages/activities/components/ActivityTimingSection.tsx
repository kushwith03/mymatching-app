import { Clock } from "lucide-react";
import DateTimePicker from "@/components/ui/DateTimePicker";

interface ActivityTimingSectionProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  formData: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  setFormData: (data: any) => void;
  formErrors?: { [key: string]: string };
}

export default function ActivityTimingSection({
  formData,
  setFormData,
  formErrors = {},
}: ActivityTimingSectionProps) {
  return (
    <section className="space-y-6 bg-white border border-[#E5E7EB] rounded-[24px] lg:rounded-[32px] p-6 lg:p-8 shadow-soft">
      <div className="flex items-center gap-3 text-[#064E3B]">
        <Clock size={20} />
        <h2 className="text-[10px] lg:text-sm font-black uppercase tracking-widest">
          Timing
        </h2>
      </div>
      <div className="space-y-4 text-left">
        <div id="field-start_time">
          <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">
            Start Time
          </label>
          <DateTimePicker
            value={formData.start_time}
            onChange={(val) => setFormData({ ...formData, start_time: val })}
            placeholder="Select Start Time"
          />
          {formErrors.start_time && (
            <p className="text-red-500 text-[11px] font-semibold mt-2 text-left">
              {formErrors.start_time}
            </p>
          )}
        </div>
        <div id="field-end_time">
          <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">
            End Time
          </label>
          <DateTimePicker
            value={formData.end_time}
            onChange={(val) => setFormData({ ...formData, end_time: val })}
            placeholder="Select End Time"
          />
          {formErrors.end_time && (
            <p className="text-red-500 text-[11px] font-semibold mt-2 text-left">
              {formErrors.end_time}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

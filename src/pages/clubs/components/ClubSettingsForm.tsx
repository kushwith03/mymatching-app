import { Shield } from "lucide-react";

interface ClubSettingsFormProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  formData: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  setFormData: (data: any) => void;
}

export default function ClubSettingsForm({
  formData,
  setFormData,
}: ClubSettingsFormProps) {
  return (
    <div className="p-4 bg-gray-50 border border-gray-100 rounded-xl">
      <label className="flex items-start gap-3 cursor-pointer">
        <div className="flex items-center h-5">
          <input
            type="checkbox"
            checked={formData.is_private}
            onChange={(e) =>
              setFormData({ ...formData, is_private: e.target.checked })
            }
            className="w-4 h-4 text-[#064E3B] bg-white border-gray-300 rounded focus:ring-[#064E3B] focus:ring-2"
          />
        </div>
        <div>
          <div className="text-sm font-bold text-gray-900 flex items-center gap-1.5">
            <Shield size={14} className="text-gray-500" /> Private Club
          </div>
          <p className="text-xs text-gray-500 mt-0.5 font-medium leading-relaxed">
            If enabled, members must be approved by an admin before they can
            join, view the feed, or attend club activities.
          </p>
        </div>
      </label>
    </div>
  );
}

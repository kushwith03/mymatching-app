import { MapPin, Tag, Camera } from "lucide-react";
import { CATEGORIES } from "@/constants/activityCategories";

interface ClubBasicInfoFormProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  formData: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  setFormData: (data: any) => void;
}

export default function ClubBasicInfoForm({
  formData,
  setFormData,
}: ClubBasicInfoFormProps) {
  return (
    <>
      <div>
        <label className="block text-sm font-bold text-gray-900 mb-1.5">
          Club Name
        </label>
        <input
          type="text"
          required
          minLength={3}
          maxLength={100}
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="e.g. Bangalore Trekkers"
          className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#064E3B]/20 focus:border-[#064E3B] transition-all font-medium"
        />
      </div>

      <div>
        <label className="block text-sm font-bold text-gray-900 mb-1.5">
          Description
        </label>
        <textarea
          required
          minLength={10}
          maxLength={1000}
          value={formData.description}
          onChange={(e) =>
            setFormData({ ...formData, description: e.target.value })
          }
          placeholder="What is this club about?"
          rows={3}
          className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#064E3B]/20 focus:border-[#064E3B] transition-all font-medium resize-none"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-bold text-gray-900 mb-1.5 flex items-center gap-1.5">
            <Tag size={14} className="text-gray-400" /> Category
          </label>
          <select
            required
            value={formData.category}
            onChange={(e) =>
              setFormData({ ...formData, category: e.target.value })
            }
            className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#064E3B]/20 focus:border-[#064E3B] transition-all font-medium"
          >
            <option value="">Select Category...</option>
            {CATEGORIES.map((c: any /* eslint-disable-line @typescript-eslint/no-explicit-any */) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-bold text-gray-900 mb-1.5 flex items-center gap-1.5">
            <MapPin size={14} className="text-gray-400" /> City
          </label>
          <input
            type="text"
            required
            value={formData.city}
            onChange={(e) => setFormData({ ...formData, city: e.target.value })}
            placeholder="e.g. Bangalore"
            className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#064E3B]/20 focus:border-[#064E3B] transition-all font-medium"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-bold text-gray-900 mb-1.5 flex items-center gap-1.5">
          <Camera size={14} className="text-gray-400" /> Logo URL (Optional)
        </label>
        <input
          type="url"
          value={formData.logo_url}
          onChange={(e) =>
            setFormData({ ...formData, logo_url: e.target.value })
          }
          placeholder="https://example.com/logo.jpg"
          className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#064E3B]/20 focus:border-[#064E3B] transition-all font-medium text-sm"
        />
      </div>
    </>
  );
}
import { LayoutGrid, Users } from "lucide-react";
import { CATEGORIES, SUBCATEGORIES } from "@/constants/activityCategories";
import { useEligibleClubsForHosting } from "@/hooks/useEligibleClubsForHosting";

interface ActivityCoreDetailsSectionProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  formData: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  setFormData: (data: any) => void;
  formErrors?: { [key: string]: string };
}

export default function ActivityCoreDetailsSection({
  formData,
  setFormData,
  formErrors = {},
}: ActivityCoreDetailsSectionProps) {
  const { eligibleClubs } = useEligibleClubsForHosting();

  return (
    <section className="space-y-6 bg-white border border-[#E5E7EB] rounded-[24px] lg:rounded-[32px] p-6 lg:p-10 shadow-soft">
      <div className="flex items-center gap-3 text-[#064E3B]">
        <LayoutGrid size={20} />
        <h2 className="text-[10px] lg:text-sm font-black uppercase tracking-widest">
          Core Details
        </h2>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="sm:col-span-2">
          <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 text-left">
            Activity Title
          </label>
          <input
            id="field-title"
            type="text"
            required
            maxLength={100}
            placeholder="e.g. Sunday Morning Football ⚽"
            value={formData.title}
            onChange={(e) =>
              setFormData({ ...formData, title: e.target.value })
            }
            className={`w-full px-5 py-4 rounded-xl border ${formErrors.title ? "border-red-400 focus:ring-red-500/10 focus:border-red-500" : "border-gray-100 focus:ring-[#064E3B]/5 focus:border-[#064E3B]"} focus:outline-none focus:ring-4 transition-all text-lg font-bold`}
          />
          {formErrors.title && (
            <p className="text-red-500 text-[11px] font-semibold mt-2 text-left">
              {formErrors.title}
            </p>
          )}
        </div>

        {eligibleClubs.length > 0 && (
          <div className="sm:col-span-2">
            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 text-left">
              Host as Club (Optional)
            </label>
            <select
              value={formData.club_id || ""}
              onChange={(e) =>
                setFormData({ ...formData, club_id: e.target.value || null })
              }
              className="w-full px-5 py-4 rounded-xl border border-gray-100 focus:outline-none focus:ring-4 focus:ring-[#064E3B]/5 focus:border-[#064E3B] transition-all font-bold text-gray-700"
            >
              <option value="">Host as individual</option>
              {eligibleClubs.map((club: any /* eslint-disable-line @typescript-eslint/no-explicit-any */) => (
                <option key={club.id} value={club.id}>
                  {club.name}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="sm:col-span-2">
          <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4 text-left">
            Category
          </label>
          <div
            id="field-category"
            className="grid grid-cols-2 md:grid-cols-3 gap-3"
          >
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() =>
                  setFormData({
                    ...formData,
                    category: cat.id,
                    sub_category: "",
                  })
                }
                className={`flex flex-col items-center justify-center gap-2 p-4 rounded-2xl border-2 transition-all ${
                  formData.category === cat.id
                    ? "border-[#064E3B] bg-[#064E3B]/5 text-[#064E3B]"
                    : formErrors.category
                      ? "border-red-200 bg-red-50 text-red-400"
                      : "border-gray-100 bg-white hover:border-[#064E3B]/30 hover:bg-gray-50 text-gray-500"
                }`}
              >
                <span className="text-2xl">{cat.icon}</span>
                <span className="text-xs font-bold uppercase tracking-wider">
                  {cat.label}
                </span>
              </button>
            ))}
          </div>
          {formErrors.category && (
            <p className="text-red-500 text-[11px] font-semibold mt-3 text-left">
              {formErrors.category}
            </p>
          )}
        </div>

        {formData.category && SUBCATEGORIES[formData.category] && (
          <div className="sm:col-span-2 animate-in fade-in slide-in-from-top-4 duration-300">
            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 text-left">
              Specific Activity
            </label>
            <div id="field-sub_category" className="flex flex-wrap gap-2">
              {SUBCATEGORIES[formData.category].map((sub: string) => (
                <button
                  key={sub}
                  type="button"
                  onClick={() =>
                    setFormData({ ...formData, sub_category: sub })
                  }
                  className={`px-4 py-2 rounded-full border text-xs font-bold uppercase tracking-wider transition-colors ${
                    formData.sub_category === sub
                      ? "bg-[#064E3B] text-white border-[#064E3B]"
                      : formErrors.sub_category
                        ? "bg-white text-red-500 border-red-200"
                        : "bg-white text-gray-500 border-gray-200 hover:border-[#064E3B] hover:text-[#064E3B]"
                  }`}
                >
                  {sub}
                </button>
              ))}
            </div>
            {formErrors.sub_category && (
              <p className="text-red-500 text-[11px] font-semibold mt-3 text-left">
                {formErrors.sub_category}
              </p>
            )}
          </div>
        )}

        <div id="field-max_participants">
          <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 text-left">
            Max Spots
          </label>
          <div className="relative">
            <Users
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300"
              size={18}
            />
            <input
              type="number"
              min="1"
              max="100"
              placeholder="e.g. 10"
              value={formData.max_participants}
              onWheel={(e) => (e.target as HTMLInputElement).blur()}
              onChange={(e) => {
                const val = parseInt(e.target.value);
                setFormData({
                  ...formData,
                  max_participants: isNaN(val) ? "" : val,
                });
              }}
              className={`w-full pl-12 pr-5 py-4 rounded-xl border ${formErrors.max_participants ? "border-red-400 focus:ring-red-500/10 focus:border-red-500" : "border-gray-100 focus:ring-[#064E3B]/5 focus:border-[#064E3B]"} focus:outline-none focus:ring-4 transition-all font-bold`}
            />
          </div>
          {formErrors.max_participants && (
            <p className="text-red-500 text-[11px] font-semibold mt-2 text-left">
              {formErrors.max_participants}
            </p>
          )}
        </div>
      </div>

      <div>
        <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 text-left">
          The Plan (Description)
        </label>
        <textarea
          id="field-description"
          rows={6}
          maxLength={2000}
          placeholder="What's the vibe? Who should join? Do they need to bring anything?"
          value={formData.description}
          onChange={(e) =>
            setFormData({ ...formData, description: e.target.value })
          }
          className={`w-full px-5 py-4 rounded-xl border ${formErrors.description ? "border-red-400 focus:ring-red-500/10 focus:border-red-500" : "border-gray-100 focus:ring-[#064E3B]/5 focus:border-[#064E3B]"} focus:outline-none focus:ring-4 transition-all resize-none font-medium text-gray-600 leading-relaxed`}
        />
        {formErrors.description && (
          <p className="text-red-500 text-[11px] font-semibold mt-2 text-left">
            {formErrors.description}
          </p>
        )}
      </div>
    </section>
  );
}
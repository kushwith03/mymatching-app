import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCreateClubFlow } from "@/features/clubs/hooks/useClubFlows";
import { ArrowLeft } from "lucide-react";
import ClubBasicInfoForm from "./components/ClubBasicInfoForm";
import ClubSettingsForm from "./components/ClubSettingsForm";

export default function CreateClub() {
  const navigate = useNavigate();
  const { handleCreate, isPending } = useCreateClubFlow();

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category: "",
    city: "",
    is_private: false,
    rules: "",
    cover_image_url: "",
    logo_url: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await handleCreate(formData);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 pb-24">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-gray-500 hover:text-gray-900 transition-colors mb-6 font-medium text-sm"
      >
        <ArrowLeft size={16} />
        Back
      </button>

      <div className="bg-white border border-gray-200/80 rounded-3xl p-6 md:p-8 shadow-sm">
        <div className="mb-8">
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">
            Create a Club
          </h1>
          <p className="text-gray-500 mt-1">
            Start your own community and host activities.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <ClubBasicInfoForm formData={formData} setFormData={setFormData} />
            <ClubSettingsForm formData={formData} setFormData={setFormData} />
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="w-full py-3.5 bg-[#064E3B] text-white font-bold rounded-xl shadow-[0_4px_12px_rgba(6,78,59,0.2)] hover:bg-[#043427] hover:shadow-[0_6px_16px_rgba(6,78,59,0.3)] transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {isPending ? "Creating..." : "Create Club"}
          </button>
        </form>
      </div>
    </div>
  );
}

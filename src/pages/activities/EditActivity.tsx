import { useState, useEffect } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import {
  ChevronLeft,
  ShieldCheck,
  ShieldAlert,
  Loader2,
  Save,
} from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import ActivityFormSections from "./components/ActivityFormSections";

export default function EditActivity() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "INDOOR",
    venue_name: "",
    venue_locality: "",
    latitude: 12.9716,
    longitude: 77.5946,
    start_time: "",
    end_time: "",
    max_participants: 4,
    min_reliability_score: 0,
    require_identity_tier: 0,
  });

  const { data: activity, isLoading: fetchingActivity } = useQuery({
    queryKey: ["activity-edit", id],
    queryFn: async () => {
      const { data } = await api.get(`/activities/${id}`);
      return data.activity;
    },
    enabled: !!id,
  });

  useEffect(() => {
    if (activity) {
      if (user && activity.host_id !== user.id) {
        navigate(`/activities/${id}`);
        return;
      }

      setFormData({
        title: activity.title,
        description: activity.description || "",
        category: activity.category,
        venue_name: activity.venue_name || "",
        venue_locality: activity.venue_locality || "",
        latitude: activity.latitude,
        longitude: activity.longitude,
        start_time: new Date(activity.start_time).toISOString().slice(0, 16),
        end_time: new Date(activity.end_time).toISOString().slice(0, 16),
        max_participants: activity.max_participants,
        min_reliability_score: activity.min_reliability_score || 0,
        require_identity_tier: activity.require_identity_tier || 0,
      });
    }
  }, [activity, user, navigate, id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await api.patch(`/activities/${id}`, {
        ...formData,
        start_time: new Date(formData.start_time),
        end_time: new Date(formData.end_time),
      });
      queryClient.invalidateQueries({ queryKey: ["activity", id] });
      navigate(`/activities/${id}`);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to update activity");
    } finally {
      setLoading(false);
    }
  };

  if (fetchingActivity)
    return (
      <div className="w-full h-screen flex items-center justify-center bg-[#F9FAFB]">
        <Loader2 className="animate-spin text-[#064E3B]" size={32} />
      </div>
    );

  return (
    <div className="w-full min-h-screen bg-[#F9FAFB]">
      <header className="px-6 lg:px-12 py-6 lg:py-8 bg-white border-b border-[#E5E7EB] flex items-center justify-between sticky top-0 z-50">
        <div className="space-y-1">
          <h1 className="text-xl lg:text-2xl font-bold text-gray-900 tracking-tight uppercase">
            Edit Intent
          </h1>
          <p className="text-[10px] font-bold text-[#064E3B] uppercase tracking-widest opacity-60">
            Rescheduling & Logistics Management
          </p>
        </div>
        <Link
          to={`/activities/${id}`}
          className="flex items-center gap-2 text-gray-400 hover:text-[#064E3B] transition-colors font-bold uppercase tracking-widest text-[10px]"
        >
          <ChevronLeft size={16} />
          Cancel
        </Link>
      </header>

      <form onSubmit={handleSubmit} className="p-4 lg:p-12 max-w-7xl mx-auto">
        <div className="grid grid-cols-12 gap-8 lg:gap-12">
          {/* Left Column: Form Fields */}
          <div className="col-span-12 lg:col-span-7">
            <ActivityFormSections
              formData={formData}
              setFormData={setFormData}
            />
          </div>

          {/* Right Column: Impact of Change */}
          <div className="col-span-12 lg:col-span-5">
            <div className="lg:sticky lg:top-32 space-y-8">
              <section className="p-8 lg:p-10 bg-[#064E3B] rounded-[24px] lg:rounded-[40px] text-white shadow-soft-xl space-y-8 relative overflow-hidden">
                <div className="space-y-4 relative z-10">
                  <div className="flex items-center gap-3">
                    <ShieldCheck size={24} className="text-white" />
                    <h3 className="text-xl font-bold uppercase tracking-tight">
                      Trust Protocol
                    </h3>
                  </div>
                  <p className="text-sm text-white/70 font-medium leading-relaxed uppercase tracking-wider">
                    Updating an active intent triggers automated notification
                    and reminder recalculations.
                  </p>
                </div>

                <div className="space-y-4 relative z-10">
                  {[
                    {
                      label: "Broadcasting",
                      text: "All approved participants will be notified immediately.",
                    },
                    {
                      label: "Reminders",
                      text: "Countdown alerts will be recalculated for the new time.",
                    },
                    {
                      label: "Withdrawal Window",
                      text: "Participants may withdraw without penalty.",
                    },
                  ].map((item, idx) => (
                    <div
                      key={idx}
                      className="flex gap-4 p-4 bg-white/5 rounded-2xl border border-white/10"
                    >
                      <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center font-bold text-xs shrink-0">
                        {idx + 1}
                      </div>
                      <div className="space-y-1">
                        <p className="text-[10px] font-black uppercase tracking-widest text-white">
                          {item.label}
                        </p>
                        <p className="text-[11px] text-white/50 leading-relaxed font-medium">
                          {item.text}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-4 relative z-10">
                  {error && (
                    <div className="p-4 bg-red-500/20 border border-red-500/30 rounded-xl flex gap-3 text-red-200 mb-6">
                      <ShieldAlert size={18} className="shrink-0" />
                      <p className="text-xs font-bold uppercase tracking-tight">
                        {error}
                      </p>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-white text-[#064E3B] py-5 rounded-[24px] font-black shadow-xl hover:bg-gray-50 transition-all text-sm uppercase tracking-[0.2em] flex items-center justify-center gap-3 disabled:opacity-50"
                  >
                    {loading ? (
                      <Loader2 className="animate-spin" size={20} />
                    ) : (
                      <>
                        <Save size={20} />
                        Update Registry
                      </>
                    )}
                  </button>
                </div>

                <ShieldCheck
                  size={240}
                  className="absolute -right-16 -bottom-16 text-white/[0.03] rotate-12"
                />
              </section>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}

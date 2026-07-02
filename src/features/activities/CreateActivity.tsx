import { Link } from "react-router-dom";
import { ChevronLeft, ShieldAlert, Loader2, Save, Info } from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import ActivityFormSections from "./components/ActivityFormSections";
import { useCreateActivity } from "@/features/activities/hooks/useCreateActivity";

export default function CreateActivity() {
  const user = useAuthStore((state) => state.user);
  const isBelowTier1 = (user?.identity_tier || 0) < 1;

  const {
    formData,
    setFormData,
    error,
    formErrors,
    createMutation,
    handleSubmit,
  } = useCreateActivity();

  return (
    <div className="w-full min-h-screen bg-[#F9FAFB]">
      <header className="px-6 lg:px-12 py-6 lg:py-8 bg-white border-b border-[#E5E7EB] flex items-center justify-between sticky top-0 z-50">
        <div className="space-y-1">
          <h1 className="text-xl lg:text-2xl font-bold text-gray-900 tracking-tight">
            Create Activity
          </h1>
          <p className="text-sm font-medium text-gray-500">
            Host a trusted match in your city
          </p>
        </div>
        <Link
          to="/"
          className="flex items-center gap-2 text-gray-400 hover:text-[#064E3B] transition-colors font-bold uppercase tracking-widest text-[10px]"
        >
          <ChevronLeft size={16} />
          Exit
        </Link>
      </header>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="p-4 lg:p-12 max-w-7xl mx-auto"
      >
        <div className="grid grid-cols-12 gap-8 lg:gap-12">
          {/* Left Column: Form Fields */}
          <div className="col-span-12 lg:col-span-7">
            <ActivityFormSections
              formData={formData}
              setFormData={setFormData}
              formErrors={formErrors}
            />
          </div>

          {/* Right Column: Protocol & Security */}
          <div className="col-span-12 lg:col-span-5">
            <div className="lg:sticky lg:top-32 space-y-8">
              <section className="p-8 lg:p-10 bg-[#064E3B] rounded-[24px] lg:rounded-[40px] text-white shadow-soft-xl space-y-8 relative overflow-hidden">
                <div className="space-y-2 relative z-10">
                  <h3 className="text-xl font-bold tracking-tight">
                    Trust Guidelines
                  </h3>
                  <p className="text-sm text-white/70 font-medium leading-relaxed">
                    To keep our community safe, please ensure you show up.
                    Consistent no-shows may affect your ability to host.
                  </p>
                </div>

                <div className="space-y-4 relative z-10">
                  <div className="flex gap-4 p-4 bg-white/5 rounded-2xl border border-white/10">
                    <Info size={20} className="text-white/60 shrink-0" />
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-white">
                        Location Privacy
                      </p>
                      <p className="text-xs text-white/70 leading-relaxed">
                        Exact coordinates are only revealed to participants you
                        approve.
                      </p>
                    </div>
                  </div>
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

                  {isBelowTier1 && (
                    <div className="p-4 bg-amber-500/20 border border-amber-500/30 rounded-xl flex flex-col gap-3 text-amber-100 mb-6">
                      <div className="flex gap-3">
                        <ShieldAlert
                          size={18}
                          className="shrink-0 text-amber-400"
                        />
                        <p className="text-xs font-bold uppercase tracking-tight text-amber-400">
                          Verification Required
                        </p>
                      </div>
                      <p className="text-xs text-amber-100/80 font-medium">
                        You must link a mobile number to host activities. This
                        helps keep our community safe.
                      </p>
                      <Link
                        to="/profile"
                        className="bg-amber-400 text-amber-950 font-bold text-[10px] uppercase tracking-widest py-3 px-4 rounded-xl text-center mt-2 hover:bg-amber-300 transition-colors"
                      >
                        Verify Mobile Number
                      </Link>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={createMutation.isPending || isBelowTier1}
                    className="w-full bg-white text-[#064E3B] py-4 rounded-[24px] font-semibold shadow-md hover:bg-gray-50 transition-all text-sm flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {createMutation.isPending ? (
                      <Loader2 className="animate-spin" size={20} />
                    ) : (
                      <>
                        <Save size={20} />
                        Create Activity
                      </>
                    )}
                  </button>
                </div>
              </section>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}

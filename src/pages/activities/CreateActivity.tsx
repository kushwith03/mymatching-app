import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { ChevronLeft, ShieldAlert, Loader2, Save, Info } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import ActivityFormSections from './components/ActivityFormSections';
import { validateActivityTimes } from '@/lib/validation';

export default function CreateActivity() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const queryClient = useQueryClient();
  const [error, setError] = useState('');
  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});


  
  const isBelowTier1 = (user?.identity_tier || 0) < 1;

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    sub_category: '',
    venue_name: '',
    venue_locality: '',
    latitude: null as number | null,
    longitude: null as number | null,
    start_time: '',
    end_time: '',
    max_participants: '' as number | '',
    min_reliability_score: 0,
    require_identity_tier: 0,
  });

  useEffect(() => {
    if (Object.keys(formErrors).length === 0) return;
    
    setFormErrors(prev => {
      const next = { ...prev };
      if (formData.title?.trim() && next.title) delete next.title;
      if (formData.category && next.category) delete next.category;
      if (formData.sub_category && next.sub_category) delete next.sub_category;
      if (formData.description?.trim() && next.description) delete next.description;
      if (formData.start_time && next.start_time) delete next.start_time;
      if (formData.end_time && next.end_time) delete next.end_time;
      if (formData.venue_name?.trim() && next.venue_name) delete next.venue_name;
      if (formData.latitude && next.location) delete next.location;
      if (formData.max_participants && formData.max_participants > 0 && next.max_participants) delete next.max_participants;
      
      // If time errors were resolved
      if (formData.start_time && formData.end_time && (next.start_time || next.end_time)) {
        const timeError = validateActivityTimes(new Date(formData.start_time), new Date(formData.end_time));
        if (!timeError) {
          delete next.start_time;
          delete next.end_time;
        }
      }
      
      // Remove main error if all field errors are resolved
      if (Object.keys(next).length === 0 && error) {
        setError('');
      }
      
      return Object.keys(next).length === Object.keys(prev).length ? prev : next;
    });
  }, [formData, error]);

  const createMutation = useMutation({
    mutationFn: async (payload: any) => {
      const { data } = await api.post('/activities', payload);
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['activities'] });
      navigate(`/activities/${data.activity.id}`);
    },
    onError: (err: any) => {
      let errorMessage = err.response?.data?.error || 'Failed to launch activity';
      try {
        const parsedError = JSON.parse(errorMessage);
        if (Array.isArray(parsedError)) {
          errorMessage = parsedError.map((e: any) => e.message).join(' • ');
        }
      } catch (e) {
        // Not a JSON string
      }
      setError(errorMessage);
    }
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setFormErrors({});
    
    // Front-end validation
    const errors: { [key: string]: string } = {};
    if (!formData.title?.trim()) errors.title = "Give your activity a catchy title.";
    if (!formData.category) errors.category = "Please choose a category.";
    if (!formData.sub_category) errors.sub_category = "Which specific activity are you planning?";
    if (!formData.description?.trim()) errors.description = "Add a quick description so people know what to expect.";
    if (!formData.start_time) errors.start_time = "When should people arrive?";
    if (!formData.end_time) errors.end_time = "When will you wrap up?";
    if (!formData.latitude || !formData.longitude) errors.location = "Please pin the exact location on the map.";
    if (!formData.venue_name?.trim()) errors.venue_name = "Where are you all meeting?";
    if (!formData.max_participants || formData.max_participants < 1) errors.max_participants = "How many people can join?";
    
    if (formData.start_time && formData.end_time) {
      const timeError = validateActivityTimes(new Date(formData.start_time), new Date(formData.end_time));
      if (timeError) {
        errors.start_time = timeError;
        errors.end_time = timeError;
      }
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      setError("Almost there! We just need a few more details.");
      
      // Auto scroll to first error
      const firstErrorField = Object.keys(errors)[0];
      const element = document.getElementById(`field-${firstErrorField}`);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    try {
      const payload: any = { ...formData };
      
      // Sanitize fields to prevent Zod validation errors
      if (payload.venue_name) {
        payload.venue_name = payload.venue_name.slice(0, 100);
      }
      if (!payload.venue_locality) {
        delete payload.venue_locality;
      }
      
      const startDate = new Date(formData.start_time);
      const endDate = new Date(formData.end_time);
      
      const timeError = validateActivityTimes(startDate, endDate);
      if (timeError) {
        setError(timeError);
        return;
      }
      
      createMutation.mutate({
        ...payload,
        start_time: startDate,
        end_time: endDate,
      });
    } catch (err: any) {
      // Catch any unexpected sync errors
      setError('An unexpected error occurred.');
    }
  };

  return (
    <div className="w-full min-h-screen bg-[#F9FAFB]">
      <header className="px-6 lg:px-12 py-6 lg:py-8 bg-white border-b border-[#E5E7EB] flex items-center justify-between sticky top-0 z-50">
        <div className="space-y-1">
          <h1 className="text-xl lg:text-2xl font-bold text-gray-900 tracking-tight">Create Activity</h1>
          <p className="text-sm font-medium text-gray-500">Host a trusted match in your city</p>
        </div>
        <Link to="/" className="flex items-center gap-2 text-gray-400 hover:text-[#064E3B] transition-colors font-bold uppercase tracking-widest text-[10px]">
          <ChevronLeft size={16} />
          Exit
        </Link>
      </header>

      <form onSubmit={handleSubmit} noValidate className="p-4 lg:p-12 max-w-7xl mx-auto">
        <div className="grid grid-cols-12 gap-8 lg:gap-12">
          {/* Left Column: Form Fields */}
          <div className="col-span-12 lg:col-span-7">
            <ActivityFormSections formData={formData} setFormData={setFormData} formErrors={formErrors} />
          </div>

          {/* Right Column: Protocol & Security */}
          <div className="col-span-12 lg:col-span-5">
            <div className="lg:sticky lg:top-32 space-y-8">


                <section className="p-8 lg:p-10 bg-[#064E3B] rounded-[24px] lg:rounded-[40px] text-white shadow-soft-xl space-y-8 relative overflow-hidden">
                  <div className="space-y-2 relative z-10">
                    <h3 className="text-xl font-bold tracking-tight">Trust Guidelines</h3>
                    <p className="text-sm text-white/70 font-medium leading-relaxed">
                      To keep our community safe, please ensure you show up. Consistent no-shows may affect your ability to host.
                    </p>
                  </div>

                  <div className="space-y-4 relative z-10">
                     <div className="flex gap-4 p-4 bg-white/5 rounded-2xl border border-white/10">
                        <Info size={20} className="text-white/60 shrink-0" />
                        <div className="space-y-1">
                           <p className="text-sm font-semibold text-white">Location Privacy</p>
                           <p className="text-xs text-white/70 leading-relaxed">Exact coordinates are only revealed to participants you approve.</p>
                        </div>
                     </div>
                  </div>

                  <div className="pt-4 relative z-10">
                    {error && (
                      <div className="p-4 bg-red-500/20 border border-red-500/30 rounded-xl flex gap-3 text-red-200 mb-6">
                        <ShieldAlert size={18} className="shrink-0" />
                        <p className="text-xs font-bold uppercase tracking-tight">{error}</p>
                      </div>
                    )}

                    {isBelowTier1 && (
                      <div className="p-4 bg-amber-500/20 border border-amber-500/30 rounded-xl flex flex-col gap-3 text-amber-100 mb-6">
                        <div className="flex gap-3">
                          <ShieldAlert size={18} className="shrink-0 text-amber-400" />
                          <p className="text-xs font-bold uppercase tracking-tight text-amber-400">Verification Required</p>
                        </div>
                        <p className="text-xs text-amber-100/80 font-medium">You must link a mobile number to host activities. This helps keep our community safe.</p>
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

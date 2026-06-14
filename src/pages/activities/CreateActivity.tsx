import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '@/lib/api';
import { MapPin, Users, Info, ChevronLeft, LayoutGrid, Clock, ShieldCheck, ShieldAlert, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import LocationPicker from '@/components/activities/LocationPicker';

export default function CreateActivity() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const isBelowTier2 = (user?.identity_tier || 0) < 2;

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'INDOOR',
    venue_name: '',
    venue_locality: '',
    latitude: 12.9716, // Default Bangalore
    longitude: 77.5946,
    start_time: '',
    end_time: '',
    max_participants: 4,
    min_reliability_score: 0,
    require_identity_tier: 0,
  });

  const handleLocationSelect = (loc: { lat: number; lng: number; address: string; locality: string }) => {
    setFormData(prev => ({
      ...prev,
      latitude: loc.lat,
      longitude: loc.lng,
      venue_name: loc.address.split(',')[0], // Use first part of address as venue name suggestion
      venue_locality: loc.locality,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const { data } = await api.post('/activities', {
        ...formData,
        start_time: new Date(formData.start_time),
        end_time: new Date(formData.end_time),
      });
      navigate(`/activities/${data.activity.id}`);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create activity');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full min-h-screen">
      <header className="px-12 py-8 bg-white border-b border-gray-100 flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-black text-foreground tracking-tight uppercase">Host Activity</h1>
          <p className="text-trust-blue font-bold text-xs uppercase tracking-widest opacity-60">Marketplace Listing Creation</p>
        </div>
        <Link to="/" className="flex items-center gap-2 text-trust-blue hover:text-trust-green transition-colors font-bold uppercase tracking-widest text-xs">
          <ChevronLeft size={18} />
          Cancel
        </Link>
      </header>

      <form onSubmit={handleSubmit} className="p-12">
        <div className="grid grid-cols-12 gap-12">
          {/* Left Column: Form Fields */}
          <div className="col-span-12 lg:col-span-7 space-y-10">
            {/* Basic Info */}
            <section className="space-y-6">
              <div className="flex items-center gap-3 text-trust-green">
                <LayoutGrid size={20} />
                <h2 className="text-sm font-black uppercase tracking-widest">Activity Details</h2>
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div className="col-span-2">
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 text-left">Activity Title</label>
                  <input 
                    type="text" 
                    required
                    maxLength={100}
                    value={formData.title}
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                    placeholder="e.g. Saturday Morning Badminton"
                    className="w-full px-5 py-4 rounded-lg border border-gray-200 focus:outline-none focus:ring-4 focus:ring-trust-green/5 focus:border-trust-green transition-all text-lg font-bold"
                  />
                  <p className="text-[8px] font-bold text-gray-300 uppercase tracking-widest mt-1 text-right">{formData.title.length} / 100</p>
                </div>
                
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 text-left">Category</label>
                  <select 
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                    className="w-full px-5 py-4 rounded-lg border border-gray-200 focus:outline-none focus:ring-4 focus:ring-trust-green/5 focus:border-trust-green transition-all bg-white font-bold"
                  >
                    <option value="INDOOR">Indoor</option>
                    <option value="OUTDOOR">Outdoor</option>
                    <option value="TRAVEL">Travel</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 text-left">Max Participants</label>
                  <div className="relative">
                    <Users className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
                    <input 
                      type="tel" 
                      inputMode="numeric"
                      min="1"
                      max="100"
                      required
                      value={formData.max_participants}
                      onChange={(e) => {
                        const val = e.target.value.replace(/\D/g, '');
                        const num = parseInt(val);
                        if (val === '') {
                           setFormData({...formData, max_participants: 0});
                        } else if (!isNaN(num)) {
                           setFormData({...formData, max_participants: Math.min(100, Math.max(1, num))});
                        }
                      }}
                      className="w-full pl-12 pr-5 py-4 rounded-lg border border-gray-200 focus:outline-none focus:ring-4 focus:ring-trust-green/5 focus:border-trust-green transition-all font-bold"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 text-left">Description</label>
                <textarea 
                  rows={6}
                  maxLength={2000}
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  placeholder="Describe the activity, skill level required, and any specific rules..."
                  className="w-full px-5 py-4 rounded-lg border border-gray-200 focus:outline-none focus:ring-4 focus:ring-trust-green/5 focus:border-trust-green transition-all resize-none font-medium text-trust-blue leading-relaxed"
                />
                <p className="text-[8px] font-bold text-gray-300 uppercase tracking-widest mt-1 text-right">{formData.description.length} / 2000</p>
              </div>
            </section>

            {/* Schedule & Location */}
            <div className="grid grid-cols-2 gap-8 pt-6 border-t border-gray-100">
               <section className="space-y-6">
                <div className="flex items-center gap-3 text-trust-green">
                  <Clock size={20} />
                  <h2 className="text-sm font-black uppercase tracking-widest">Timing</h2>
                </div>
                <div className="space-y-4 text-left">
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Start</label>
                    <input 
                      type="datetime-local" 
                      required
                      value={formData.start_time}
                      onChange={(e) => setFormData({...formData, start_time: e.target.value})}
                      className="w-full px-5 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-4 focus:ring-trust-green/5 focus:border-trust-green transition-all font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">End</label>
                    <input 
                      type="datetime-local" 
                      required
                      value={formData.end_time}
                      onChange={(e) => setFormData({...formData, end_time: e.target.value})}
                      className="w-full px-5 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-4 focus:ring-trust-green/5 focus:border-trust-green transition-all font-bold"
                    />
                  </div>
                </div>
              </section>

              <section className="space-y-6">
                <div className="flex items-center gap-3 text-trust-green">
                  <MapPin size={20} />
                  <h2 className="text-sm font-black uppercase tracking-widest">Location & Privacy</h2>
                </div>
                
                {/* Interactive Map Picker */}
                <LocationPicker 
                  onLocationSelect={handleLocationSelect} 
                  initialLat={formData.latitude}
                  initialLng={formData.longitude}
                />

                <div className="space-y-4 text-left">
                  <div className="col-span-2">
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 text-left">Venue Name (Suggested)</label>
                    <input 
                      type="text" 
                      required
                      value={formData.venue_name}
                      onChange={(e) => setFormData({...formData, venue_name: e.target.value})}
                      placeholder="e.g. Starbucks, Indiranagar"
                      className="w-full px-5 py-4 rounded-lg border border-gray-200 focus:outline-none focus:ring-4 focus:ring-trust-green/5 focus:border-trust-green transition-all font-bold"
                    />
                  </div>

                  <div className="col-span-2">
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 text-left">Locality / Area (Publicly Visible)</label>
                    <input 
                      type="text" 
                      required
                      value={formData.venue_locality}
                      onChange={(e) => setFormData({...formData, venue_locality: e.target.value})}
                      placeholder="e.g. Indiranagar, HSR Layout"
                      className="w-full px-5 py-4 rounded-lg border border-gray-200 focus:outline-none focus:ring-4 focus:ring-trust-green/5 focus:border-trust-green transition-all font-bold"
                    />
                  </div>
                </div>
              </section>
            </div>

            {/* Host Requirements */}
            <div className="pt-6 border-t border-gray-100 space-y-6">
              <div className="flex items-center gap-3 text-[#064E3B]">
                <ShieldCheck size={20} />
                <h2 className="text-sm font-black uppercase tracking-widest">Join Requirements</h2>
              </div>
              
              <div className="grid grid-cols-2 gap-8">
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 text-left">Required Identity Tier</label>
                  <select 
                    value={formData.require_identity_tier}
                    onChange={(e) => setFormData({...formData, require_identity_tier: parseInt(e.target.value)})}
                    className="w-full px-5 py-4 rounded-lg border border-gray-200 focus:outline-none focus:ring-4 focus:ring-trust-green/5 focus:border-trust-green transition-all bg-white font-bold"
                  >
                    <option value="0">Any Member</option>
                    <option value="1">Mobile Verified</option>
                    <option value="2">Gov ID Verified</option>
                  </select>
                  <p className="text-[8px] font-bold text-gray-400 uppercase tracking-widest mt-2">Minimum verification level to request access.</p>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 text-left">Min Reliability Score</label>
                  <div className="relative">
                    <Star className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
                    <input 
                      type="number" 
                      min="0"
                      max="1000"
                      step="50"
                      required
                      value={formData.min_reliability_score === 0 ? '' : formData.min_reliability_score}
                      onChange={(e) => {
                        const val = parseInt(e.target.value) || 0;
                        setFormData({...formData, min_reliability_score: Math.min(1000, Math.max(0, val))});
                      }}
                      placeholder="e.g. 800"
                      className="w-full pl-12 pr-5 py-4 rounded-lg border border-gray-200 focus:outline-none focus:ring-4 focus:ring-trust-green/5 focus:border-trust-green transition-all font-bold"
                    />
                  </div>
                  <p className="text-[8px] font-bold text-gray-400 uppercase tracking-widest mt-2">0 - 1000 range. Recommended: 750+ for serious intents.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Instructions & Action */}
          <div className="col-span-12 lg:col-span-5">
            <div className="sticky top-12 space-y-8">
              <section className="p-8 bg-white border border-gray-200 rounded-lg shadow-xl shadow-black/[0.02] space-y-8">
                <div className="space-y-4">
                  <div className="flex items-center gap-3 text-trust-green">
                    <ShieldCheck size={24} />
                    <h3 className="text-lg font-black uppercase tracking-tight">Host Integrity</h3>
                  </div>
                  <p className="text-sm text-trust-blue font-medium leading-relaxed">
                    By launching this activity, you are committing to be at the venue on time. As the Host, your reliability score has a higher weight.
                  </p>
                </div>

                {isBelowTier2 && (
                  <div className="p-6 bg-amber-50 border border-amber-100 rounded-lg space-y-4 animate-in zoom-in duration-300">
                    <div className="flex items-center gap-3 text-amber-600">
                      <ShieldAlert size={24} />
                      <h4 className="text-xs font-black uppercase tracking-widest">Aadhaar Required to Host</h4>
                    </div>
                    <p className="text-[10px] text-amber-700 font-bold uppercase leading-loose">
                      To ensure marketplace safety, all hosts must be Government ID verified (Tier 2). Please complete your trust profile to continue.
                    </p>
                    <Link 
                      to="/profile" 
                      className="block w-full text-center py-3 bg-amber-600 text-white rounded-lg font-black uppercase tracking-widest text-[10px] shadow-lg shadow-amber-200"
                    >
                      Verify Trust Resume
                    </Link>
                  </div>
                )}

                <div className="space-y-4">
                   <div className="flex gap-4 p-5 bg-gray-50 rounded-lg border border-gray-100">
                     <Info size={20} className="text-trust-blue shrink-0" />
                     <div className="space-y-1">
                       <p className="text-[10px] font-black uppercase tracking-widest text-trust-blue">Marketplace Privacy</p>
                       <p className="text-xs text-gray-500 font-medium">Exact coordinates and navigation are hidden until you approve a participant.</p>
                     </div>
                   </div>
                </div>

                {error && (
                  <div className="p-4 bg-red-50 border border-red-100 rounded-lg flex gap-3 text-trust-red">
                    <Info size={18} className="shrink-0" />
                    <p className="text-xs font-bold leading-tight uppercase tracking-tight">{error}</p>
                  </div>
                )}

                <button 
                  type="submit"
                  disabled={loading || isBelowTier2}
                  className="w-full bg-[#064E3B] text-white py-5 rounded-lg font-black shadow-2xl shadow-[#064E3B]/20 hover:opacity-90 active:scale-[0.98] transition-all text-xl uppercase tracking-widest disabled:opacity-50 disabled:bg-gray-300"
                >
                  {loading ? 'Processing...' : 'Launch Marketplace Entry'}
                </button>
              </section>

              <div className="px-4">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] leading-loose text-center">
                  MyMatching Protocol: Automated outcome detection is active. Failure to host may result in platform restriction.
                </p>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}

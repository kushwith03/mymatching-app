import { LayoutGrid, Users, Clock, MapPin, ShieldCheck, Star } from 'lucide-react';
import { CATEGORIES, SUBCATEGORIES } from '@/constants/activityCategories';
import LocationPicker from '@/components/activities/LocationPicker';
import DateTimePicker from '@/components/ui/DateTimePicker';
import { useEligibleClubsForHosting } from '@/hooks/useEligibleClubsForHosting';

interface ActivityFormSectionsProps {
  formData: any;
  setFormData: (data: any) => void;
  formErrors?: { [key: string]: string };
}


export default function ActivityFormSections({ formData, setFormData, formErrors = {} }: ActivityFormSectionsProps) {
  const { eligibleClubs } = useEligibleClubsForHosting();
  const handleLocationSelect = (loc: { lat: number; lng: number; address: string; locality: string }) => {
    setFormData((prev: any) => ({
      ...prev,
      latitude: loc.lat,
      longitude: loc.lng,
      venue_name: loc.address.split(',')[0],
      venue_locality: loc.locality,
    }));
  };

  return (
    <div className="space-y-8 lg:space-y-10">
      {/* Basic Info */}
      <section className="space-y-6 bg-white border border-[#E5E7EB] rounded-[24px] lg:rounded-[32px] p-6 lg:p-10 shadow-soft">
        <div className="flex items-center gap-3 text-[#064E3B]">
          <LayoutGrid size={20} />
          <h2 className="text-[10px] lg:text-sm font-black uppercase tracking-widest">Core Details</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="sm:col-span-2">
            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 text-left">Activity Title</label>
            <input 
              id="field-title"
              type="text" 
              required
              maxLength={100}
              placeholder="e.g. Sunday Morning Football ⚽"
              value={formData.title}
              onChange={(e) => setFormData({...formData, title: e.target.value})}
              className={`w-full px-5 py-4 rounded-xl border ${formErrors.title ? 'border-red-400 focus:ring-red-500/10 focus:border-red-500' : 'border-gray-100 focus:ring-[#064E3B]/5 focus:border-[#064E3B]'} focus:outline-none focus:ring-4 transition-all text-lg font-bold`}
            />
            {formErrors.title && <p className="text-red-500 text-[11px] font-semibold mt-2 text-left">{formErrors.title}</p>}
          </div>

          {eligibleClubs.length > 0 && (
            <div className="sm:col-span-2">
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 text-left">Host as Club (Optional)</label>
              <select
                value={formData.club_id || ''}
                onChange={(e) => setFormData({...formData, club_id: e.target.value || null})}
                className="w-full px-5 py-4 rounded-xl border border-gray-100 focus:outline-none focus:ring-4 focus:ring-[#064E3B]/5 focus:border-[#064E3B] transition-all font-bold text-gray-700"
              >
                <option value="">Host as individual</option>
                {eligibleClubs.map((club: any) => (
                  <option key={club.id} value={club.id}>{club.name}</option>
                ))}
              </select>
            </div>
          )}
          
          <div className="sm:col-span-2">
            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4 text-left">Category</label>
            <div id="field-category" className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {CATEGORIES.map(cat => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setFormData({...formData, category: cat.id, sub_category: ''})}
                  className={`flex flex-col items-center justify-center gap-2 p-4 rounded-2xl border-2 transition-all ${
                    formData.category === cat.id 
                      ? 'border-[#064E3B] bg-[#064E3B]/5 text-[#064E3B]' 
                      : formErrors.category
                        ? 'border-red-200 bg-red-50 text-red-400'
                        : 'border-gray-100 bg-white hover:border-[#064E3B]/30 hover:bg-gray-50 text-gray-500'
                  }`}
                >
                  <span className="text-2xl">{cat.icon}</span>
                  <span className="text-xs font-bold uppercase tracking-wider">{cat.label}</span>
                </button>
              ))}
            </div>
            {formErrors.category && <p className="text-red-500 text-[11px] font-semibold mt-3 text-left">{formErrors.category}</p>}
          </div>

          {formData.category && SUBCATEGORIES[formData.category] && (
            <div className="sm:col-span-2 animate-in fade-in slide-in-from-top-4 duration-300">
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 text-left">
                Specific Activity
              </label>
              <div id="field-sub_category" className="flex flex-wrap gap-2">
                {SUBCATEGORIES[formData.category].map(sub => (
                  <button
                    key={sub}
                    type="button"
                    onClick={() => setFormData({...formData, sub_category: sub})}
                    className={`px-4 py-2 rounded-full border text-xs font-bold uppercase tracking-wider transition-colors ${
                      formData.sub_category === sub
                        ? 'bg-[#064E3B] text-white border-[#064E3B]'
                        : formErrors.sub_category
                          ? 'bg-white text-red-500 border-red-200'
                          : 'bg-white text-gray-500 border-gray-200 hover:border-[#064E3B] hover:text-[#064E3B]'
                    }`}
                  >
                    {sub}
                  </button>
                ))}
              </div>
              {formErrors.sub_category && <p className="text-red-500 text-[11px] font-semibold mt-3 text-left">{formErrors.sub_category}</p>}
            </div>
          )}

          <div id="field-max_participants">
            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 text-left">Max Spots</label>
            <div className="relative">
              <Users className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
              <input 
                type="number" 
                min="1"
                max="100"
                placeholder="e.g. 10"
                value={formData.max_participants}
                onWheel={(e) => (e.target as HTMLInputElement).blur()}
                onChange={(e) => {
                  const val = parseInt(e.target.value);
                  setFormData({...formData, max_participants: isNaN(val) ? '' : val});
                }}
                className={`w-full pl-12 pr-5 py-4 rounded-xl border ${formErrors.max_participants ? 'border-red-400 focus:ring-red-500/10 focus:border-red-500' : 'border-gray-100 focus:ring-[#064E3B]/5 focus:border-[#064E3B]'} focus:outline-none focus:ring-4 transition-all font-bold`}
              />
            </div>
            {formErrors.max_participants && <p className="text-red-500 text-[11px] font-semibold mt-2 text-left">{formErrors.max_participants}</p>}
          </div>
        </div>

        <div>
          <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 text-left">The Plan (Description)</label>
          <textarea 
            id="field-description"
            rows={6}
            maxLength={2000}
            placeholder="What's the vibe? Who should join? Do they need to bring anything?"
            value={formData.description}
            onChange={(e) => setFormData({...formData, description: e.target.value})}
            className={`w-full px-5 py-4 rounded-xl border ${formErrors.description ? 'border-red-400 focus:ring-red-500/10 focus:border-red-500' : 'border-gray-100 focus:ring-[#064E3B]/5 focus:border-[#064E3B]'} focus:outline-none focus:ring-4 transition-all resize-none font-medium text-gray-600 leading-relaxed`}
          />
          {formErrors.description && <p className="text-red-500 text-[11px] font-semibold mt-2 text-left">{formErrors.description}</p>}
        </div>
      </section>

      {/* Timing & Location */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
         <section className="space-y-6 bg-white border border-[#E5E7EB] rounded-[24px] lg:rounded-[32px] p-6 lg:p-8 shadow-soft">
          <div className="flex items-center gap-3 text-[#064E3B]">
            <Clock size={20} />
            <h2 className="text-[10px] lg:text-sm font-black uppercase tracking-widest">Timing</h2>
          </div>
          <div className="space-y-4 text-left">
            <div id="field-start_time">
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Start Time</label>
              <DateTimePicker 
                value={formData.start_time}
                onChange={(val) => setFormData({...formData, start_time: val})}
                placeholder="Select Start Time"
              />
              {formErrors.start_time && <p className="text-red-500 text-[11px] font-semibold mt-2 text-left">{formErrors.start_time}</p>}
            </div>
            <div id="field-end_time">
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">End Time</label>
              <DateTimePicker 
                value={formData.end_time}
                onChange={(val) => setFormData({...formData, end_time: val})}
                placeholder="Select End Time"
              />
              {formErrors.end_time && <p className="text-red-500 text-[11px] font-semibold mt-2 text-left">{formErrors.end_time}</p>}
            </div>
          </div>
        </section>

        <section className="space-y-6 bg-white border border-[#E5E7EB] rounded-[24px] lg:rounded-[32px] p-6 lg:p-8 shadow-soft">
          <div className="flex items-center gap-3 text-[#064E3B]">
            <MapPin size={20} />
            <h2 className="text-[10px] lg:text-sm font-black uppercase tracking-widest">Location</h2>
          </div>
          
          <div id="field-location">
            <LocationPicker 
              onLocationSelect={handleLocationSelect} 
              initialLat={formData.latitude}
              initialLng={formData.longitude}
              error={formErrors.location}
            />
            {formErrors.location && <p className="text-red-500 text-[11px] font-semibold mt-3 text-center">{formErrors.location}</p>}
          </div>

          <div className="space-y-4 text-left">
            <div id="field-venue_name">
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Venue Name</label>
              <input 
                type="text" 
                required
                placeholder="e.g. Central Park (Turf 4)"
                value={formData.venue_name}
                onChange={(e) => setFormData({...formData, venue_name: e.target.value})}
                className={`w-full px-4 py-3 rounded-xl border ${formErrors.venue_name ? 'border-red-400 focus:ring-red-500/10 focus:border-red-500' : 'border-gray-100 focus:ring-[#064E3B]/5 focus:border-[#064E3B]'} focus:outline-none focus:ring-4 transition-all font-bold text-sm`}
              />
              {formErrors.venue_name && <p className="text-red-500 text-[11px] font-semibold mt-2 text-left">{formErrors.venue_name}</p>}
            </div>
          </div>
        </section>
      </div>

      {/* Host Requirements */}
      <div className="pt-6 border-t border-[#E5E7EB] space-y-6">
        <div className="flex items-center gap-3 text-[#064E3B]">
          <ShieldCheck size={20} />
          <h2 className="text-[10px] lg:text-sm font-black uppercase tracking-widest">Join Requirements</h2>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
          <div>
            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 text-left">Required Identity Tier (Optional)</label>
            <select 
              value={formData.require_identity_tier}
              onChange={(e) => setFormData({...formData, require_identity_tier: parseInt(e.target.value)})}
              className="w-full px-5 py-4 rounded-xl border border-gray-100 focus:outline-none focus:ring-4 focus:ring-[#064E3B]/5 focus:border-[#064E3B] transition-all bg-white font-bold"
            >
              <option value="0">Any Member</option>
              <option value="1">Mobile Verified</option>
              <option value="2">Gov ID Verified</option>
            </select>
            <p className="text-[8px] font-bold text-gray-400 uppercase tracking-widest mt-2">Min verification level to request access.</p>
          </div>

          <div>
            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 text-left">Min Reliability Score (Optional)</label>
            <div className="relative">
              <Star className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
              <input 
                type="number" 
                min="0"
                max="5"
                step="0.1"
                value={formData.min_reliability_score === 0 ? '' : formData.min_reliability_score}
                onWheel={(e) => (e.target as HTMLInputElement).blur()}
                onChange={(e) => {
                  const val = parseFloat(e.target.value) || 0;
                  setFormData({...formData, min_reliability_score: Math.min(5, Math.max(0, val))});
                }}
                placeholder="e.g. 4.5"
                className="w-full pl-12 pr-5 py-4 rounded-xl border border-gray-100 focus:outline-none focus:ring-4 focus:ring-[#064E3B]/5 focus:border-[#064E3B] transition-all font-bold"
              />
            </div>
            <p className="text-[8px] font-bold text-gray-400 uppercase tracking-widest mt-2">Recommended: 4.5+ for high-stakes intents.</p>
          </div>

          <div>
            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 text-left">Min Trust Score (%)</label>
            <div className="relative">
              <ShieldCheck className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
              <input 
                type="number" 
                min="0"
                max="100"
                step="5"
                value={formData.min_trust_score || ''}
                onWheel={(e) => (e.target as HTMLInputElement).blur()}
                onChange={(e) => {
                  const val = parseInt(e.target.value) || 0;
                  setFormData({...formData, min_trust_score: Math.min(100, Math.max(0, val))});
                }}
                placeholder="e.g. 80"
                className="w-full pl-12 pr-5 py-4 rounded-xl border border-gray-100 focus:outline-none focus:ring-4 focus:ring-[#064E3B]/5 focus:border-[#064E3B] transition-all font-bold"
              />
            </div>
            <p className="text-[8px] font-bold text-gray-400 uppercase tracking-widest mt-2">Optional percentage-based requirement.</p>
          </div>

          <div>
            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 text-left">Recurrence</label>
            <select 
              value={formData.recurrence_pattern || ''}
              onChange={(e) => setFormData({...formData, recurrence_pattern: e.target.value || null})}
              className="w-full px-5 py-4 rounded-xl border border-gray-100 focus:outline-none focus:ring-4 focus:ring-[#064E3B]/5 focus:border-[#064E3B] transition-all bg-white font-bold"
            >
              <option value="">One-time Activity</option>
              <option value="WEEKLY">Weekly</option>
              <option value="MONTHLY">Monthly</option>
            </select>
            <p className="text-[8px] font-bold text-gray-400 uppercase tracking-widest mt-2">Will auto-create future instances.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

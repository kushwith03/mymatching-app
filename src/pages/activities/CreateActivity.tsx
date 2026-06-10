import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '@/lib/api';
import { MapPin, Calendar, Users, Info } from 'lucide-react';

export default function CreateActivity() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'INDOOR',
    venue_name: '',
    latitude: 12.9716, // Default Bangalore
    longitude: 77.5946,
    start_time: '',
    end_time: '',
    max_participants: 4,
  });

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
    <div className="max-w-2xl mx-auto p-8">
      <header className="mb-10">
        <h1 className="text-3xl font-bold text-foreground tracking-tight">Host an Activity</h1>
        <p className="text-trust-blue mt-2">Set the stage for a reliable real-world meeting.</p>
      </header>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Basic Info */}
        <section className="space-y-6">
          <div className="grid grid-cols-2 gap-6">
            <div className="col-span-2">
              <label className="block text-sm font-bold text-foreground mb-2">Activity Title</label>
              <input 
                type="text" 
                required
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
                placeholder="e.g. Saturday Morning Badminton"
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-trust-green/20 focus:border-trust-green transition-all"
              />
            </div>
            
            <div>
              <label className="block text-sm font-bold text-foreground mb-2">Category</label>
              <select 
                value={formData.category}
                onChange={(e) => setFormData({...formData, category: e.target.value})}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-trust-green/20 focus:border-trust-green transition-all bg-white"
              >
                <option value="INDOOR">Indoor</option>
                <option value="OUTDOOR">Outdoor</option>
                <option value="TRAVEL">Travel</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold text-foreground mb-2">Capacity</label>
              <div className="relative">
                <Users className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input 
                  type="number" 
                  min="1"
                  required
                  value={formData.max_participants}
                  onChange={(e) => setFormData({...formData, max_participants: parseInt(e.target.value)})}
                  className="w-full pl-12 pr-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-trust-green/20 focus:border-trust-green transition-all"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-foreground mb-2">Description</label>
            <textarea 
              rows={4}
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              placeholder="Describe the activity, skill level required, and any specific rules..."
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-trust-green/20 focus:border-trust-green transition-all resize-none"
            />
          </div>
        </section>

        {/* Schedule */}
        <section className="space-y-6">
          <div className="flex items-center gap-2 text-trust-green">
            <Calendar size={18} />
            <h2 className="text-sm font-bold uppercase tracking-widest">Schedule</h2>
          </div>
          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-bold text-foreground mb-2">Start Time</label>
              <input 
                type="datetime-local" 
                required
                value={formData.start_time}
                onChange={(e) => setFormData({...formData, start_time: e.target.value})}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-trust-green/20 focus:border-trust-green transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-foreground mb-2">End Time</label>
              <input 
                type="datetime-local" 
                required
                value={formData.end_time}
                onChange={(e) => setFormData({...formData, end_time: e.target.value})}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-trust-green/20 focus:border-trust-green transition-all"
              />
            </div>
          </div>
        </section>

        {/* Location */}
        <section className="space-y-6">
          <div className="flex items-center gap-2 text-trust-green">
            <MapPin size={18} />
            <h2 className="text-sm font-bold uppercase tracking-widest">Location</h2>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-foreground mb-2">Venue Name</label>
              <input 
                type="text" 
                required
                value={formData.venue_name}
                onChange={(e) => setFormData({...formData, venue_name: e.target.value})}
                placeholder="e.g. Decathlon Sports Arena"
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-trust-green/20 focus:border-trust-green transition-all"
              />
            </div>
            <div className="p-4 bg-amber-50 rounded-xl flex gap-3 text-amber-800">
              <Info size={20} className="shrink-0" />
              <p className="text-xs font-medium leading-relaxed">
                Coordinates are used for the Marketplace map and GPS check-in. 
                Exact coordinates are hidden from the public until participants are approved.
              </p>
            </div>
          </div>
        </section>

        {error && <p className="text-trust-red text-sm font-bold">{error}</p>}

        <div className="pt-6">
          <button 
            type="submit"
            disabled={loading}
            className="w-full bg-trust-green text-white py-4 rounded-xl font-bold shadow-lg shadow-trust-green/20 hover:scale-[1.01] active:scale-[0.99] transition-all disabled:opacity-50"
          >
            {loading ? 'Creating...' : 'Launch Activity'}
          </button>
        </div>
      </form>
    </div>
  );
}

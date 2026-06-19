import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCreateClub } from '@/hooks/useClubs';
import { Shield, MapPin, Tag, ArrowLeft, Camera } from 'lucide-react';

const CATEGORIES = [
  { id: 'SPORTS', label: 'Sports', icon: '🏃‍♂️' },
  { id: 'SOCIAL', label: 'Social', icon: '🤝' },
  { id: 'PARTY', label: 'Party', icon: '🎉' },
  { id: 'ENTERTAINMENT', label: 'Entertainment', icon: '🎬' },
  { id: 'TRAVEL', label: 'Travel', icon: '✈️' },
  { id: 'LIFESTYLE', label: 'Lifestyle', icon: '🎨' },
];

export default function CreateClub() {
  const navigate = useNavigate();
  const createMutation = useCreateClub();
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: '',
    city: '',
    is_private: false,
    rules: '',
    cover_image_url: '',
    logo_url: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const club = await createMutation.mutateAsync(formData);
      navigate(`/clubs/${club.slug || club.id}`);
    } catch (err) {
      console.error('Failed to create club', err);
    }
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
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">Create a Club</h1>
          <p className="text-gray-500 mt-1">Start your own community and host activities.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-gray-900 mb-1.5">Club Name</label>
              <input 
                type="text"
                required
                minLength={3}
                maxLength={100}
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Bangalore Trekkers"
                className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#064E3B]/20 focus:border-[#064E3B] transition-all font-medium"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-900 mb-1.5">Description</label>
              <textarea 
                required
                minLength={10}
                maxLength={1000}
                value={formData.description}
                onChange={e => setFormData({ ...formData, description: e.target.value })}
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
                  onChange={e => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#064E3B]/20 focus:border-[#064E3B] transition-all font-medium"
                >
                  <option value="">Select Category...</option>
                  {CATEGORIES.map((c: any) => (
                    <option key={c.id} value={c.id}>{c.label}</option>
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
                  onChange={e => setFormData({ ...formData, city: e.target.value })}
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
                onChange={e => setFormData({ ...formData, logo_url: e.target.value })}
                placeholder="https://example.com/logo.jpg"
                className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#064E3B]/20 focus:border-[#064E3B] transition-all font-medium text-sm"
              />
            </div>

            <div className="p-4 bg-gray-50 border border-gray-100 rounded-xl">
              <label className="flex items-start gap-3 cursor-pointer">
                <div className="flex items-center h-5">
                  <input
                    type="checkbox"
                    checked={formData.is_private}
                    onChange={e => setFormData({ ...formData, is_private: e.target.checked })}
                    className="w-4 h-4 text-[#064E3B] bg-white border-gray-300 rounded focus:ring-[#064E3B] focus:ring-2"
                  />
                </div>
                <div>
                  <div className="text-sm font-bold text-gray-900 flex items-center gap-1.5">
                    <Shield size={14} className="text-gray-500" /> Private Club
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5 font-medium leading-relaxed">
                    If enabled, members must be approved by an admin before they can join, view the feed, or attend club activities.
                  </p>
                </div>
              </label>
            </div>
          </div>

          <button 
            type="submit"
            disabled={createMutation.isPending}
            className="w-full py-3.5 bg-[#064E3B] text-white font-bold rounded-xl shadow-[0_4px_12px_rgba(6,78,59,0.2)] hover:bg-[#043427] hover:shadow-[0_6px_16px_rgba(6,78,59,0.3)] transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {createMutation.isPending ? 'Creating...' : 'Create Club'}
          </button>
        </form>
      </div>
    </div>
  );
}

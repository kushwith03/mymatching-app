import { MapPin } from "lucide-react";
import LocationPicker from "@/components/activities/LocationPicker";

interface ActivityLocationSectionProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  formData: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  setFormData: (data: any) => void;
  formErrors?: { [key: string]: string };
}

export default function ActivityLocationSection({
  formData,
  setFormData,
  formErrors = {},
}: ActivityLocationSectionProps) {
  const handleLocationSelect = (loc: {
    lat: number;
    lng: number;
    address: string;
    locality: string;
  }) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    setFormData((prev: any) => ({
      ...prev,
      latitude: loc.lat,
      longitude: loc.lng,
      venue_name: loc.address.split(",")[0],
      venue_locality: loc.locality,
    }));
  };

  return (
    <section className="space-y-6 bg-white border border-[#E5E7EB] rounded-[24px] lg:rounded-[32px] p-6 lg:p-8 shadow-soft">
      <div className="flex items-center gap-3 text-[#064E3B]">
        <MapPin size={20} />
        <h2 className="text-[10px] lg:text-sm font-black uppercase tracking-widest">
          Location
        </h2>
      </div>

      <div id="field-location">
        <LocationPicker
          onLocationSelect={handleLocationSelect}
          initialLat={formData.latitude}
          initialLng={formData.longitude}
          error={formErrors.location}
        />
        {formErrors.location && (
          <p className="text-red-500 text-[11px] font-semibold mt-3 text-center">
            {formErrors.location}
          </p>
        )}
      </div>

      <div className="space-y-4 text-left">
        <div id="field-venue_name">
          <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">
            Venue Name
          </label>
          <input
            type="text"
            required
            placeholder="e.g. Central Park (Turf 4)"
            value={formData.venue_name}
            onChange={(e) =>
              setFormData({ ...formData, venue_name: e.target.value })
            }
            className={`w-full px-4 py-3 rounded-xl border ${formErrors.venue_name ? "border-red-400 focus:ring-red-500/10 focus:border-red-500" : "border-gray-100 focus:ring-[#064E3B]/5 focus:border-[#064E3B]"} focus:outline-none focus:ring-4 transition-all font-bold text-sm`}
          />
          {formErrors.venue_name && (
            <p className="text-red-500 text-[11px] font-semibold mt-2 text-left">
              {formErrors.venue_name}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

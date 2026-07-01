import { useState } from "react";
import { useAuthStore } from "@/store/authStore";
import api from "@/lib/api";

export default function DemoDataControl() {
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  if (!user) return null;

  const handleGenerate = async () => {
    setLoading(true);
    setMessage("");
    try {
      const res = await api.post("/demo/generate");
      setMessage(`Success: Created ${res.data.activitiesCount} activities.`);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      setMessage(`Error: ${err.response?.data?.error || err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async () => {
    setLoading(true);
    setMessage("");
    try {
      await api.post("/demo/remove");
      setMessage("Success: Demo data removed.");
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      setMessage(`Error: ${err.response?.data?.error || err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-[9999]">
      {isOpen && (
        <div className="absolute bottom-16 right-0 mb-2 w-64 bg-white p-4 rounded-lg shadow-2xl border border-trust-green/20">
          <h3 className="text-xs font-black text-trust-green uppercase tracking-widest mb-4">
            Demo Control
          </h3>
          <div className="space-y-2">
            <button
              onClick={handleGenerate}
              disabled={loading}
              className="w-full text-[10px] font-bold bg-trust-green text-white py-2 rounded uppercase tracking-wider hover:opacity-90 disabled:opacity-50"
            >
              Generate Demo Data
            </button>
            <button
              onClick={handleRemove}
              disabled={loading}
              className="w-full text-[10px] font-bold bg-trust-red text-white py-2 rounded uppercase tracking-wider hover:opacity-90 disabled:opacity-50"
            >
              Remove Demo Data
            </button>
          </div>
          {message && (
            <p className="mt-3 text-[10px] font-bold text-gray-500 uppercase tracking-wide">
              {message}
            </p>
          )}
        </div>
      )}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-12 h-12 bg-blue-600 text-white rounded-full shadow-2xl border-2 border-white flex items-center justify-center hover:scale-110 active:scale-95 transition-all cursor-pointer"
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
        </svg>
      </button>
    </div>
  );
}

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import { ShieldAlert, TrendingUp, MapPin } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import AdminSkeleton from "./components/AdminSkeleton";

export default function AdminDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "demand-signals"],
    queryFn: async () => {
      const { data } = await api.get("/marketplace/demand-signals");
      return data;
    },
  });

  if (isLoading) {
    return <AdminSkeleton />;
  }

  return (
    <div className="w-full h-full bg-canvas overflow-y-auto p-4 lg:p-8 animate-in fade-in">
      <div className="max-w-6xl mx-auto space-y-8">
        <header className="flex items-center justify-between pb-6 border-b border-surface-dim">
          <div className="space-y-1">
            <h1 className="text-2xl font-black text-text-primary uppercase tracking-tight flex items-center gap-3">
              <ShieldAlert className="text-destructive-red" />
              Marketplace Intelligence
            </h1>
            <p className="text-xs font-bold text-text-secondary uppercase tracking-widest">
              Admin Restricted Area
            </p>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Key Metrics */}
          <div className="bg-surface border border-surface-dim p-6 rounded-2xl shadow-elevation-1 space-y-2">
            <p className="text-[10px] font-black text-text-secondary uppercase tracking-widest flex items-center gap-2">
              <TrendingUp size={14} className="text-primary" />
              Total Demand Signals
            </p>
            <p className="text-5xl font-black text-text-primary">
              {data?.volume || 0}
            </p>
          </div>

          <div className="bg-surface border border-surface-dim p-6 rounded-2xl shadow-elevation-1 space-y-4 lg:col-span-2">
            <p className="text-[10px] font-black text-text-secondary uppercase tracking-widest flex items-center gap-2">
              <MapPin size={14} className="text-primary" />
              Top Requested Categories
            </p>
            <div className="flex flex-wrap gap-4">
              {data?.topCategories?.map((cat: { count?: unknown; category?: unknown }, i: number) => (
                <div
                  key={i}
                  className="flex items-center gap-3 bg-canvas px-4 py-3 rounded-xl border border-surface-dim"
                >
                  <span className="text-lg font-black text-primary">
                    {cat.count}
                  </span>
                  <span className="text-xs font-bold text-text-primary uppercase tracking-widest">
                    {cat.category}
                  </span>
                </div>
              ))}
              {(!data?.topCategories || data.topCategories.length === 0) && (
                <p className="text-xs text-text-secondary italic">
                  No data available.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Recent Signals List */}
        <div className="bg-surface border border-surface-dim rounded-2xl shadow-elevation-1 overflow-hidden">
          <div className="p-6 border-b border-surface-dim bg-canvas/50">
            <h2 className="text-sm font-black text-text-primary uppercase tracking-widest">
              Recent Signals
            </h2>
          </div>
          <div className="divide-y divide-surface-dim">
            {data?.recentSignals?.map((signal: { id?: unknown; category?: unknown; created_at?: unknown; lat?: unknown; lng?: unknown; radius_km?: unknown }) => (
              <div
                key={signal.id}
                className="p-4 flex items-center justify-between hover:bg-surface-hover transition-colors"
              >
                <div className="space-y-1">
                  <p className="text-sm font-bold text-text-primary">
                    {signal.category}
                  </p>
                  <p className="text-[10px] text-text-secondary uppercase tracking-widest">
                    {formatDistanceToNow(new Date(signal.created_at), {
                      addSuffix: true,
                    })}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold text-text-primary font-mono bg-canvas px-2 py-1 rounded">
                    {Number(signal.lat).toFixed(4)},{" "}
                    {Number(signal.lng).toFixed(4)}
                  </p>
                  <p className="text-[10px] text-primary font-bold tracking-widest uppercase mt-1">
                    {signal.radius_km} km radius
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
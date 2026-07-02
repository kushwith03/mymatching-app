import { Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from "@/store/authStore";
import { useUser } from "@/features/auth/hooks/useUser";

export default function ProtectedRoute() {
  const { isLoading } = useUser();
  const user = useAuthStore((state) => state.user);

  if (isLoading) {
    return (
      <div className="w-full h-full p-6 lg:p-12 animate-in fade-in duration-1000">
        <div className="max-w-5xl mx-auto space-y-8">
          {/* Header Skeleton */}
          <div className="flex items-center justify-between border-b border-surface-dim pb-8">
            <div className="space-y-3">
              <div className="h-8 w-64 bg-surface-dim animate-pulse rounded-md" />
              <div className="h-4 w-40 bg-surface-dim/50 animate-pulse rounded-sm" />
            </div>
            <div className="h-10 w-32 bg-surface-dim animate-pulse rounded-lg" />
          </div>

          {/* Content Skeletons */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="bg-surface border border-surface-dim rounded-2xl p-6 space-y-6"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-surface-dim animate-pulse shrink-0" />
                  <div className="space-y-2 flex-1">
                    <div className="h-4 w-3/4 bg-surface-dim animate-pulse rounded-sm" />
                    <div className="h-3 w-1/2 bg-surface-dim/50 animate-pulse rounded-sm" />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="h-3 w-full bg-surface-dim/30 animate-pulse rounded-sm" />
                  <div className="h-3 w-5/6 bg-surface-dim/30 animate-pulse rounded-sm" />
                  <div className="h-3 w-4/6 bg-surface-dim/30 animate-pulse rounded-sm" />
                </div>
              </div>
            ))}
          </div>

          <div className="pt-12 text-center opacity-50 flex flex-col items-center justify-center gap-4">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            <p className="text-primary font-black uppercase tracking-widest text-[10px]">
              Verifying Security State...
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth/login" replace />;
  }

  return <Outlet />;
}

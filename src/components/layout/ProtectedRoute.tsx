import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { useUser } from '@/hooks/useUser';

export default function ProtectedRoute() {
  const { isLoading } = useUser();
  const user = useAuthStore((state) => state.user);

  if (isLoading) {
    return (
      <div className="w-full h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-trust-green border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-trust-blue font-black uppercase tracking-widest text-[10px]">Verifying Security State...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth/login" replace />;
  }

  return <Outlet />;
}

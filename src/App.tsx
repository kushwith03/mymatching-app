import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AppLayout } from '@/components/layout/AppLayout';
import ProtectedRoute from '@/components/layout/ProtectedRoute';
import Login from '@/pages/auth/Login';
import VerifyOTP from '@/pages/auth/VerifyOTP';
import Marketplace from '@/pages/marketplace/Marketplace';
import ActivityDetail from '@/pages/activities/ActivityDetail';
import CreateActivity from '@/pages/activities/CreateActivity';
import TrustDashboard from '@/pages/trust/TrustDashboard';
import ErrorBoundary from '@/components/ErrorBoundary';

const queryClient = new QueryClient();

// Placeholder components for routing
const MyActivities = () => <div className="p-8"><h2>My Activities Content</h2></div>;
const Profile = () => <div className="p-8"><h2>Profile Content</h2></div>;
const Notifications = () => <div className="p-8"><h2>Notifications Content</h2></div>;

function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <Routes>
            {/* Public Auth Routes */}
            <Route path="/auth">
              <Route path="login" element={<Login />} />
              <Route path="verify" element={<VerifyOTP />} />
              <Route index element={<Navigate to="/auth/login" replace />} />
            </Route>

            {/* Protected App Routes */}
            <Route element={<ProtectedRoute />}>
              <Route path="/" element={<AppLayout />}>
                <Route index element={<Marketplace />} />
                <Route path="activities/create" element={<CreateActivity />} />
                <Route path="activities/:id" element={<ActivityDetail />} />
                <Route path="activities" element={<MyActivities />} />
                <Route path="trust" element={<TrustDashboard />} />
                <Route path="profile" element={<Profile />} />
                <Route path="notifications" element={<Notifications />} />
              </Route>
            </Route>
          </Routes>
        </BrowserRouter>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;

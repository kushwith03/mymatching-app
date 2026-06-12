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
import ProfileSettings from '@/pages/auth/ProfileSettings';
import LegalCenter from '@/pages/legal/LegalCenter';
import TermsOfService from '@/pages/legal/content/TermsOfService';
import PrivacyPolicy from '@/pages/legal/content/PrivacyPolicy';
import CommunityGuidelines from '@/pages/legal/content/CommunityGuidelines';
import CookiePolicy from '@/pages/legal/content/CookiePolicy';
import SafetyGuidelines from '@/pages/legal/content/SafetyGuidelines';
import ErrorBoundary from '@/components/ErrorBoundary';
import { Bell, Calendar } from 'lucide-react';

const queryClient = new QueryClient();

// High-Fidelity Page Placeholders
const PageStub = ({ title, subtitle, icon: Icon }: { title: string, subtitle: string, icon: any }) => (
  <div className="w-full min-h-screen">
    <header className="px-12 py-8 bg-white border-b border-gray-100">
      <h1 className="text-3xl font-black text-foreground tracking-tight uppercase">{title}</h1>
      <p className="text-trust-blue mt-1 font-bold text-xs uppercase tracking-widest opacity-60">{subtitle}</p>
    </header>
    <div className="p-12">
      <div className="text-center py-32 bg-white rounded-lg border border-gray-100 shadow-sm space-y-6">
        <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto animate-pulse">
          <Icon className="text-trust-green/40" size={40} />
        </div>
        <div className="space-y-2">
          <p className="text-lg font-black text-foreground uppercase tracking-tight">Feature Under Development</p>
          <p className="text-sm text-trust-blue font-medium px-12 max-w-lg mx-auto">
            Our developers are actively building this module to ensure marketplace integrity. 
            Check back soon for the full release.
          </p>
        </div>
      </div>
    </div>
  </div>
);

const MyActivities = () => <PageStub title="My Activities" subtitle="Your Participation & Hosting Schedule" icon={Calendar} />;
const Notifications = () => <PageStub title="Notifications" subtitle="Real-time Alerts & Activity Logs" icon={Bell} />;

function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <Routes>
            <Route path="/auth">
              <Route path="login" element={<Login />} />
              <Route path="verify" element={<VerifyOTP />} />
              <Route index element={<Navigate to="/auth/login" replace />} />
            </Route>

            <Route path="/legal">
              <Route index element={<LegalCenter />} />
              <Route path="terms_of_service" element={<TermsOfService />} />
              <Route path="privacy_policy" element={<PrivacyPolicy />} />
              <Route path="community_guidelines" element={<CommunityGuidelines />} />
              <Route path="cookie_policy" element={<CookiePolicy />} />
              <Route path="safety_guidelines" element={<SafetyGuidelines />} />
            </Route>

            <Route element={<ProtectedRoute />}>
              <Route path="/" element={<AppLayout />}>
                <Route index element={<Marketplace />} />
                <Route path="activities/create" element={<CreateActivity />} />
                <Route path="activities/:id" element={<ActivityDetail />} />
                <Route path="activities" element={<MyActivities />} />
                <Route path="trust" element={<TrustDashboard />} />
                <Route path="profile" element={<ProfileSettings />} />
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

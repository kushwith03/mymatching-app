import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AppLayout } from '@/components/layout/AppLayout';
import ProtectedRoute from '@/components/layout/ProtectedRoute';
import Login from '@/pages/auth/Login';
import ForgotPassword from '@/pages/auth/ForgotPassword';
import ResetPassword from '@/pages/auth/ResetPassword';
import Marketplace from '@/pages/marketplace/Marketplace';
import ActivityDetail from '@/pages/activities/ActivityDetail';
import CreateActivity from '@/pages/activities/CreateActivity';
import EditActivity from './pages/activities/EditActivity';
import CheckInFlow from './pages/activities/CheckInFlow';
import MyActivities from './pages/activities/MyActivities';
import GroupsDirectory from './pages/groups/GroupsDirectory';
import CreateGroup from './pages/groups/CreateGroup';
import GroupDetail from './pages/groups/GroupDetail';
import TrustDashboard from '@/pages/trust/TrustDashboard';
import TrustProfile from '@/pages/trust/TrustProfile';
import ProfileSettings from '@/pages/auth/ProfileSettings';
import DirectMessage from '@/pages/messages/DirectMessage';
import DiscoverClubs from './pages/clubs/DiscoverClubs';
import CreateClub from './pages/clubs/CreateClub';
import ClubProfile from './pages/clubs/ClubProfile';
import React from 'react';

const FriendsDirectory = React.lazy(() => import('./pages/friends/FriendsDirectory'));

const MessagesLayout = React.lazy(() => import('@/pages/messages/MessagesLayout'));
const ActivityChatWrapper = React.lazy(() => import('@/pages/messages/ActivityChatWrapper'));
import Notifications from '@/pages/notifications/Notifications';
import LegalCenter from '@/pages/legal/LegalCenter';
import TermsOfService from '@/pages/legal/content/TermsOfService';
import PrivacyPolicy from '@/pages/legal/content/PrivacyPolicy';
import CommunityGuidelines from '@/pages/legal/content/CommunityGuidelines';
import CookiePolicy from '@/pages/legal/content/CookiePolicy';
import SafetyGuidelines from '@/pages/legal/content/SafetyGuidelines';
import ErrorBoundary from '@/components/ErrorBoundary';
import AdminDashboard from '@/pages/admin/AdminDashboard';
import { SocketProvider } from '@/hooks/useSocket';

const queryClient = new QueryClient();

function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <SocketProvider>
          <BrowserRouter>
            <Routes>
            <Route path="/auth">
              <Route path="login" element={<Login />} />
              <Route index element={<Navigate to="/auth/login" replace />} />
            </Route>
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            <Route path="/legal">
              <Route index element={<LegalCenter />} />
              <Route path="terms_of_service" element={<TermsOfService />} />
              <Route path="privacy_policy" element={<PrivacyPolicy />} />
              <Route path="community_guidelines" element={<CommunityGuidelines />} />
              <Route path="cookie_policy" element={<CookiePolicy />} />
              <Route path="safety_guidelines" element={<SafetyGuidelines />} />
            </Route>

            {/* Admin Routes */}
            <Route path="/admin" element={<ProtectedRoute />}>
              <Route element={<AppLayout />}>
                <Route path="demand-signals" element={<AdminDashboard />} />
              </Route>
            </Route>

            {/* Public routes wrapped in AppLayout */}
            <Route element={<AppLayout />}>
              <Route index element={<Marketplace />} />
              <Route path="activities/:id" element={<ActivityDetail />} />
              <Route path="/groups" element={<GroupsDirectory />} />
              <Route path="/groups/:id" element={<GroupDetail />} />
              <Route path="/clubs" element={<DiscoverClubs />} />
              <Route path="/clubs/:idOrSlug" element={<ClubProfile />} />
              
              {/* Protected routes wrapped in AppLayout */}
              <Route element={<ProtectedRoute />}>
                <Route path="activities/create" element={<CreateActivity />} />
                <Route path="activities/:id/edit" element={<EditActivity />} />
                <Route path="activities/:id/check-in" element={<CheckInFlow />} />
                <Route path="activities" element={<MyActivities />} />
                <Route path="/groups/new" element={<CreateGroup />} />
                <Route path="/clubs/create" element={<CreateClub />} />
                <Route path="/friends" element={<FriendsDirectory />} />
                <Route path="trust" element={<TrustDashboard />} />
                <Route path="trust/profile/:username" element={<TrustProfile />} />
                <Route path="messages" element={<MessagesLayout />}>
                  <Route index element={
                    <div className="flex-1 flex flex-col items-center justify-center h-full text-gray-500 bg-white">
                      <p>Select a conversation to start chatting</p>
                    </div>
                  } />
                  <Route path="dm/:roomId" element={<DirectMessage />} />
                  <Route path="activity/:id" element={<ActivityChatWrapper />} />
                </Route>
                <Route path="profile" element={<ProfileSettings />} />
                <Route path="profile/:username" element={<TrustProfile />} />
                <Route path="notifications" element={<Notifications />} />
              </Route>
            </Route>

            {/* Catch-all route for undefined paths */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          </BrowserRouter>
        </SocketProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AppLayout } from "@/components/layout/AppLayout";
import ProtectedRoute from "@/components/layout/ProtectedRoute";
import React from "react";
import ErrorBoundary from "@/components/ErrorBoundary";
import { SocketProvider } from "@/hooks/useSocket";

// Eager imports for instant auth rendering
import Login from "@/pages/auth/Login";
import ForgotPassword from "@/pages/auth/ForgotPassword";
import ResetPassword from "@/pages/auth/ResetPassword";

// Lazy imports for feature modules
const Marketplace = React.lazy(() => import("@/pages/marketplace/Marketplace"));
const ActivityDetail = React.lazy(() => import("@/pages/activities/ActivityDetail"));
const CreateActivity = React.lazy(() => import("@/pages/activities/CreateActivity"));
const EditActivity = React.lazy(() => import("./pages/activities/EditActivity"));
const CheckInFlow = React.lazy(() => import("./pages/activities/CheckInFlow"));
const MyActivities = React.lazy(() => import("./pages/activities/MyActivities"));
const GroupsDirectory = React.lazy(() => import("./pages/groups/GroupsDirectory"));
const CreateGroup = React.lazy(() => import("./pages/groups/CreateGroup"));
const GroupDetail = React.lazy(() => import("./pages/groups/GroupDetail"));
const TrustDashboard = React.lazy(() => import("@/pages/trust/TrustDashboard"));
const TrustProfile = React.lazy(() => import("@/pages/trust/TrustProfile"));
const ProfileSettings = React.lazy(() => import("@/pages/auth/ProfileSettings"));
const DirectMessage = React.lazy(() => import("@/pages/messages/DirectMessage"));
const DiscoverClubs = React.lazy(() => import("./pages/clubs/DiscoverClubs"));
const CreateClub = React.lazy(() => import("./pages/clubs/CreateClub"));
const ClubProfile = React.lazy(() => import("./pages/clubs/ClubProfile"));
const FriendsDirectory = React.lazy(() => import("./pages/friends/FriendsDirectory"));
const DatingHome = React.lazy(() =>
  import("./pages/dating/DatingHome").then((m) => ({ default: m.DatingHome }))
);
const MessagesLayout = React.lazy(() => import("@/pages/messages/MessagesLayout"));
const MessagesIndex = React.lazy(() => import("@/pages/messages/MessagesIndex"));
const ActivityChatWrapper = React.lazy(() => import("@/pages/messages/ActivityChatWrapper"));
const Notifications = React.lazy(() => import("@/pages/notifications/Notifications"));
const LegalCenter = React.lazy(() => import("@/pages/legal/LegalCenter"));
const TermsOfService = React.lazy(() => import("@/pages/legal/content/TermsOfService"));
const PrivacyPolicy = React.lazy(() => import("@/pages/legal/content/PrivacyPolicy"));
const CommunityGuidelines = React.lazy(() => import("@/pages/legal/content/CommunityGuidelines"));
const CookiePolicy = React.lazy(() => import("@/pages/legal/content/CookiePolicy"));
const SafetyGuidelines = React.lazy(() => import("@/pages/legal/content/SafetyGuidelines"));
const AdminDashboard = React.lazy(() => import("@/pages/admin/AdminDashboard"));

const queryClient = new QueryClient();

function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <SocketProvider>
          <BrowserRouter>
            <React.Suspense
              fallback={
                <div className="min-h-screen flex items-center justify-center bg-background text-trust-green font-bold">
                  Loading...
                </div>
              }
            >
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
                    <Route path="dating" element={<DatingHome />} />
                    <Route path="trust" element={<TrustDashboard />} />
                    <Route path="trust/profile/:username" element={<TrustProfile />} />
                    <Route path="messages" element={<MessagesLayout />}>
                      <Route index element={<MessagesIndex />} />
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
            </React.Suspense>
          </BrowserRouter>
        </SocketProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;

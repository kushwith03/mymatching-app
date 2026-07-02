import { BrowserRouter, HashRouter, Routes, Route, Navigate } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AppLayout } from "@/components/layout/AppLayout";
import ProtectedRoute from "@/components/layout/ProtectedRoute";
import React from "react";
import ErrorBoundary from "@/components/ErrorBoundary";
import { SocketProvider } from "@/hooks/useSocket";

// Eager imports for instant auth rendering
import Login from "@/features/auth/Login";
import ForgotPassword from "@/features/auth/ForgotPassword";
import ResetPassword from "@/features/auth/ResetPassword";

// Lazy imports for feature modules
const Marketplace = React.lazy(() => import("@/features/marketplace/Marketplace"));
const ActivityDetail = React.lazy(() => import("@/features/activities/ActivityDetail"));
const CreateActivity = React.lazy(() => import("@/features/activities/CreateActivity"));
const EditActivity = React.lazy(() => import("./features/activities/EditActivity"));
const CheckInFlow = React.lazy(() => import("./features/activities/CheckInFlow"));
const MyActivities = React.lazy(() => import("./features/activities/MyActivities"));
const GroupsDirectory = React.lazy(() => import("./features/groups/GroupsDirectory"));
const CreateGroup = React.lazy(() => import("./features/groups/CreateGroup"));
const GroupDetail = React.lazy(() => import("./features/groups/GroupDetail"));
const TrustProfile = React.lazy(() => import("@/features/trust/TrustProfile"));
const ProfileSettings = React.lazy(() => import("@/features/auth/ProfileSettings"));
const DirectMessage = React.lazy(() => import("@/features/messages/DirectMessage"));
const DiscoverClubs = React.lazy(() => import("./features/clubs/DiscoverClubs"));
const CreateClub = React.lazy(() => import("./features/clubs/CreateClub"));
const ClubProfile = React.lazy(() => import("./features/clubs/ClubProfile"));
const FriendsDirectory = React.lazy(() => import("./features/friends/FriendsDirectory"));
const DatingHome = React.lazy(() =>
  import("./features/dating/DatingHome").then((m) => ({ default: m.DatingHome }))
);
const MessagesLayout = React.lazy(() => import("@/features/messages/MessagesLayout"));
const MessagesIndex = React.lazy(() => import("@/features/messages/MessagesIndex"));
const ActivityChatWrapper = React.lazy(() => import("@/features/messages/ActivityChatWrapper"));
const Notifications = React.lazy(() => import("@/features/notifications/Notifications"));
const LegalCenter = React.lazy(() => import("@/features/legal/LegalCenter"));
const TermsOfService = React.lazy(() => import("@/features/legal/content/TermsOfService"));
const PrivacyPolicy = React.lazy(() => import("@/features/legal/content/PrivacyPolicy"));
const CommunityGuidelines = React.lazy(() => import("@/features/legal/content/CommunityGuidelines"));
const CookiePolicy = React.lazy(() => import("@/features/legal/content/CookiePolicy"));
const SafetyGuidelines = React.lazy(() => import("@/features/legal/content/SafetyGuidelines"));
const AdminDashboard = React.lazy(() => import("@/features/admin/AdminDashboard"));

const queryClient = new QueryClient();

const Router = window.navigator.userAgent.includes('Electron') ? HashRouter : BrowserRouter;

export default function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <SocketProvider>
          <Router>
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
                    <Route path="trust" element={<Navigate to="/profile" replace />} />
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
          </Router>
        </SocketProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;

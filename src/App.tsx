import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AppLayout } from '@/components/layout/AppLayout';

const queryClient = new QueryClient();

// Placeholder components for routing
const Marketplace = () => <div className="p-8"><h2>Marketplace Content</h2></div>;
const MyActivities = () => <div className="p-8"><h2>My Activities Content</h2></div>;
const TrustDashboard = () => <div className="p-8"><h2>Trust Dashboard Content</h2></div>;
const Profile = () => <div className="p-8"><h2>Profile Content</h2></div>;
const Notifications = () => <div className="p-8"><h2>Notifications Content</h2></div>;

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<AppLayout />}>
            <Route index element={<Marketplace />} />
            <Route path="activities" element={<MyActivities />} />
            <Route path="trust" element={<TrustDashboard />} />
            <Route path="profile" element={<Profile />} />
            <Route path="notifications" element={<Notifications />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;

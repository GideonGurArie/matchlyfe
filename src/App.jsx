import { Toaster } from '@/components/ui/toaster';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClientInstance } from '@/lib/query-client';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';

import Landing from './pages/Landing';
import Onboarding from './pages/Onboarding';
import Discover from './pages/Discover';
import Matches from './pages/Matches';
import MyLikes from './pages/MyLikes';
import Chats from './pages/Chats';
import ChatRoom from './pages/ChatRoom';
import Profile from './pages/Profile';
import Safety from './pages/Safety';
import Recommendations from './pages/Recommendations';
import AdminUsers from './pages/admin/AdminUsers';
import AdminReports from './pages/admin/AdminReports';
import AdminHome from './pages/admin/AdminHome';
import AdminLikesDashboard from './pages/AdminLikesDashboard';
import AdminMatchmakingDashboard from './pages/AdminMatchmakingDashboard';
import AdminLogin from './pages/AdminLogin';
import AppLayout from './components/layout/AppLayout';
import AdminLayout from './components/layout/AdminLayout';
import OnboardingGuard from './components/layout/OnboardingGuard';
import AdminRoute from './components/AdminRoute';

const AppRoutes = () => {
  const { isLoadingAuth } = useAuth();

  // Wait for token validation before rendering any route
  if (isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<Landing />} />

      {/* Requires login only (no profile check yet) */}
      <Route path="/onboarding" element={<Onboarding />} />

      {/* Requires login + completed onboarding */}
      <Route element={<OnboardingGuard />}>
        <Route element={<AppLayout />}>
          <Route path="/discover" element={<Discover />} />
          <Route path="/my-likes" element={<MyLikes />} />
          <Route path="/matches" element={<Matches />} />
          <Route path="/chats" element={<Chats />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/safety" element={<Safety />} />
          <Route path="/recommendations" element={<Recommendations />} />
        </Route>
      </Route>

      {/* Full-screen chat (no bottom nav) — still needs auth */}
      <Route path="/chat/:matchId" element={<ChatRoom />} />

      {/* Admin — public login */}
      <Route path="/admin/login" element={<AdminLogin />} />

      {/* Admin — protected (role === "admin" required) */}
      <Route element={<AdminRoute />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin" element={<AdminHome />} />
          <Route path="/admin/matchmaking" element={<AdminMatchmakingDashboard />} />
          <Route path="/admin/likes" element={<AdminLikesDashboard />} />
          <Route path="/admin/users" element={<AdminUsers />} />
          <Route path="/admin/reports" element={<AdminReports />} />
        </Route>
      </Route>

      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <AppRoutes />
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  );
}

export default App;

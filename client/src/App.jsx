import { useEffect, useRef } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth, useUser } from '@clerk/react';
import Navbar from './components/Navbar';
import MobileBottomNav from './components/MobileBottomNav';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import CatalogPage from './pages/CatalogPage';
import CourseDetailPage from './pages/CourseDetailPage';
import DashboardPage from './pages/DashboardPage';
import CoursePlayerPage from './pages/CoursePlayerPage';
import { ProfilePage, SignInPage, SignUpPage } from './pages/AuthPages';
import { api, getAuthHeaders } from './lib/api';

function AuthSync() {
  const { isSignedIn, getToken } = useAuth();
  const { user } = useUser();
  const syncedRef = useRef('');

  useEffect(() => {
    if (!isSignedIn || !user) return;
    if (syncedRef.current === user.id) return;

    syncedRef.current = user.id;
    (async () => {
      try {
        const headers = await getAuthHeaders(getToken);
        await api.post(
          '/auth/sync',
          {
            email: user.primaryEmailAddress?.emailAddress,
            name: user.fullName || user.username || 'Student',
            avatarUrl: user.imageUrl,
          },
          { headers }
        );
      } catch {
        syncedRef.current = '';
      }
    })();
  }, [isSignedIn, user, getToken]);

  return null;
}

function AppShell({ clerkEnabled }) {
  const location = useLocation();
  const showFooter =
    location.pathname === '/' ||
    location.pathname === '/courses' ||
    location.pathname.startsWith('/courses/');

  return (
    <div className="flex min-h-dvh w-full flex-col overflow-x-hidden bg-[#F8FAFC] pb-20 text-[#0F172A] transition-colors md:pb-0 dark:bg-[#0B0F19] dark:text-[#F8FAFC]">
      <Navbar clerkEnabled={clerkEnabled} />
      <div className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage clerkEnabled={clerkEnabled} />} />
          <Route path="/courses" element={<CatalogPage />} />
          <Route
            path="/courses/:id"
            element={<CourseDetailPage clerkEnabled={clerkEnabled} />}
          />

          {/* Clerk Auth Routes */}
          <Route path="/sign-in/*" element={<SignInPage clerkEnabled={clerkEnabled} />} />
          <Route path="/sign-up/*" element={<SignUpPage clerkEnabled={clerkEnabled} />} />
          <Route
            path="/profile/*"
            element={
              <ProtectedRoute clerkEnabled={clerkEnabled}>
                <ProfilePage clerkEnabled={clerkEnabled} />
              </ProtectedRoute>
            }
          />

          {/* Protected Learning Routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute clerkEnabled={clerkEnabled}>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/learn/:courseId"
            element={
              <ProtectedRoute clerkEnabled={clerkEnabled}>
                <CoursePlayerPage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
      {showFooter && <Footer />}
      <MobileBottomNav clerkEnabled={clerkEnabled} />
    </div>
  );
}

export default function App({ clerkEnabled }) {
  return (
    <BrowserRouter>
      {clerkEnabled && <AuthSync />}
      <AppShell clerkEnabled={clerkEnabled} />
    </BrowserRouter>
  );
}

// src/App.tsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { AuthProvider } from './context/AuthContext';
import { LawyersProvider } from './context/LawyersContext';
import Navigation from './components/Navigation';
import ProtectedRoute from './components/ProtectedRoute';
import ClientOnlyRoute from './components/ClientOnlyRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Terms from './pages/Terms';
import Privacy from './pages/Privacy';
import Profile from './pages/Profile';
import LawyerSearch from './pages/LawyerSearch';
import LawyerDetail from './pages/LawyerDetail';
import Appointments from './pages/Appointments';
import ManualPaymentPage from './pages/ManualPaymentPage';
import PaymentRedirect from './pages/PaymentRedirect';
import Cases from './pages/Cases';
import FAQChatbot from './components/FAQChatbot';
import LawyerRegister from './pages/LawyerRegister';
import PendingApproval from './pages/PendingApproval';
import VerificationRejected from './pages/VerificationRejected';
import ToastNotification from './components/ToastNotification';

// Lawyer Dashboard Imports
import LawyerLayout from './pages/lawyer/LawyerLayout';
import LawyerDashboard from './pages/lawyer/LawyerDashboard';
import LawyerAppointments from './pages/lawyer/LawyerAppointments';
import LawyerTransactions from './pages/lawyer/LawyerTransactions';
import LawyerProfileSettings from './pages/lawyer/LawyerProfileSettings';
import LawyerWeeklySchedule from './pages/lawyer/LawyerWeeklySchedule';
import LawyerGoogleCalendar from './pages/lawyer/LawyerGoogleCalendar';
import LawyerCases from './pages/LawyerCases';

// Admin Imports
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminOverview from './pages/admin/AdminOverview';
import AdminLawyers from './pages/admin/AdminLawyers';
import AdminAppointments from './pages/admin/AdminAppointments';
import AdminUsers from './pages/admin/AdminUsers';
import AdminTransactions from './pages/admin/AdminTransactions';
import AdminAnalytics from './pages/admin/AdminAnalytics';
import AdminFaqs from './pages/admin/AdminFaqs';
import AdminVerifications from './pages/admin/AdminVerifications';
import AdminManagement from './pages/admin/AdminManagement';

function SuperAdminOnly({ children }: { children: React.ReactNode }) {
  const adminRaw = sessionStorage.getItem('admin') || localStorage.getItem('user');
  let role = '';
  try {
    role = adminRaw ? JSON.parse(adminRaw).role : '';
  } catch {
    role = '';
  }
  if (role !== 'super_admin') {
    return <Navigate to="/admin/dashboard" replace />;
  }
  return <>{children}</>;
}

function AppContent() {
  const location = useLocation();
  const isLawyerRegister = location.pathname === '/lawyer/register';
  const isLawyerRoute =
    !isLawyerRegister &&
    (location.pathname === '/lawyer' || location.pathname.startsWith('/lawyer/'));
  const isAdminRoute =
    location.pathname === '/admin' || location.pathname.startsWith('/admin/');
  const isAuthRoute =
    location.pathname === '/login' ||
    location.pathname === '/register' ||
    location.pathname === '/forgot-password' ||
    location.pathname === '/reset-password' ||
    isLawyerRegister ||
    location.pathname === '/pending-approval' ||
    location.pathname === '/verification-rejected' ||
    location.pathname === '/terms' ||
    location.pathname === '/privacy';

  const showNavigation = !isLawyerRoute && !isAdminRoute && !isAuthRoute;

  return (
    <div className="min-h-screen bg-canvas text-ink">
      {showNavigation && <Navigation />}
      <div className={showNavigation ? 'pt-16' : ''}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/lawyer/register" element={<LawyerRegister />} />
          <Route path="/pending-approval" element={<PendingApproval />} />
          <Route path="/verification-rejected" element={<VerificationRejected />} />

          {/* Client Routes */}
          <Route
            path="/profile"
            element={
              <ClientOnlyRoute>
                <Profile />
              </ClientOnlyRoute>
            }
          />
          <Route
            path="/lawyers"
            element={
              <ClientOnlyRoute>
                <LawyerSearch />
              </ClientOnlyRoute>
            }
          />
          <Route
            path="/lawyers/:id"
            element={
              <ClientOnlyRoute>
                <LawyerDetail />
              </ClientOnlyRoute>
            }
          />
          <Route
            path="/appointments"
            element={
              <ClientOnlyRoute>
                <Appointments />
              </ClientOnlyRoute>
            }
          />
          <Route
            path="/appointments/:appointmentId/payment"
            element={
              <ClientOnlyRoute>
                <ManualPaymentPage />
              </ClientOnlyRoute>
            }
          />
          <Route
            path="/appointments/:appointmentId/success"
            element={
              <ClientOnlyRoute>
                <PaymentRedirect />
              </ClientOnlyRoute>
            }
          />
          <Route
            path="/cases"
            element={
              <ClientOnlyRoute>
                <Cases />
              </ClientOnlyRoute>
            }
          />

          {/* Protected Lawyer Dashboard Routes */}
          <Route
            path="/lawyer"
            element={
              <ProtectedRoute>
                <LawyerLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<LawyerDashboard />} />
            <Route path="appointments" element={<LawyerAppointments />} />
            <Route path="cases" element={<LawyerCases />} />
            <Route path="calendar" element={<LawyerGoogleCalendar />} />
            <Route path="schedule" element={<LawyerWeeklySchedule />} />
            <Route path="earnings" element={<LawyerTransactions />} />
            <Route path="transactions" element={<LawyerTransactions />} />
            <Route path="profile" element={<LawyerProfileSettings />} />
          </Route>

          {/* Admin Routes */}
          <Route path="/admin" element={<AdminDashboard />}>
            <Route index element={<AdminOverview />} />
            <Route path="dashboard" element={<AdminOverview />} />
            <Route path="lawyers" element={<AdminLawyers />} />
            <Route path="verifications" element={<AdminVerifications />} />
            <Route path="appointments" element={<AdminAppointments />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="payments" element={<AdminTransactions />} />
            <Route
              path="analytics"
              element={
                <SuperAdminOnly>
                  <AdminAnalytics />
                </SuperAdminOnly>
              }
            />
            <Route
              path="faqs"
              element={
                <SuperAdminOnly>
                  <AdminFaqs />
                </SuperAdminOnly>
              }
            />
            <Route
              path="admins"
              element={
                <SuperAdminOnly>
                  <AdminManagement />
                </SuperAdminOnly>
              }
            />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>

        {/* FAQ Chatbot - Only on public landing and client pages */}
        {showNavigation && <FAQChatbot />}

        {/* Real-time Toast Notifications */}
        <ToastNotification />
      </div>
    </div>
  );
}

function App() {
  const googleClientId = process.env.REACT_APP_GOOGLE_CLIENT_ID || '';

  return (
    <GoogleOAuthProvider clientId={googleClientId}>
      <AuthProvider>
        <LawyersProvider>
          <Router>
            <AppContent />
          </Router>
        </LawyersProvider>
      </AuthProvider>
    </GoogleOAuthProvider>
  );
}

export default App;

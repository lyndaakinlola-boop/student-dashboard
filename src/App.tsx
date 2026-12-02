import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { StudentPortalLayout } from './components/StudentPortalLayout';
import { PortalProvider } from './context/PortalContext';
import { ToastProvider } from './context/ToastContext';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { CoursesPage } from './pages/CoursesPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { HomePage } from './pages/HomePage';
import { LeadershipPage } from './pages/LeadershipPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { AdminAcademicsTab } from './pages/admin/AdminAcademicsTab';
import {
  AdminAnnouncementsTab,
  AdminAuditLogsTab,
  AdminEnquiriesTab,
  AdminLeadershipTab,
  AdminSettingsTab,
} from './pages/admin/AdminCommunityTab';
import { AdminLayout } from './pages/admin/AdminLayout';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminOverviewTab } from './pages/admin/AdminOverviewTab';
import { AdminFinanceTab, AdminResultsTab } from './pages/admin/AdminResultsFinanceTab';
import { AdminStudentsTab } from './pages/admin/AdminStudentsTab';
import { StudentCoursesPage } from './pages/portal/StudentCoursesPage';
import {
  StudentAnnouncementsPage,
  StudentSupportPage,
} from './pages/portal/StudentExtrasPage';
import { StudentFinancePage } from './pages/portal/StudentFinancePage';
import { StudentOverviewPage } from './pages/portal/StudentOverviewPage';
import { StudentProfilePage } from './pages/portal/StudentProfilePage';
import { StudentResultsPage } from './pages/portal/StudentResultsPage';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
};

export function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <PortalProvider>
          <ScrollToTop />
          <div className="flex min-h-screen flex-col bg-[#F5F7FB] text-[#202B3C]">
            <Navbar />
            <main className="flex-1">
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<HomePage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/courses" element={<CoursesPage />} />
                <Route path="/leadership" element={<LeadershipPage />} />
                <Route path="/contact" element={<ContactPage />} />

                {/* Student Authentication */}
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/reset-password" element={<ResetPasswordPage />} />

                {/* Protected Student Portal */}
                <Route path="/portal" element={<StudentPortalLayout />}>
                  <Route index element={<StudentOverviewPage />} />
                  <Route path="profile" element={<StudentProfilePage />} />
                  <Route path="course-registration" element={<StudentCoursesPage mode="register" />} />
                  <Route path="my-courses" element={<StudentCoursesPage mode="my-courses" />} />
                  <Route path="results" element={<StudentResultsPage />} />
                  <Route path="fees" element={<StudentFinancePage tab="fees" />} />
                  <Route path="payments" element={<StudentFinancePage tab="payments" />} />
                  <Route path="payment-history" element={<StudentFinancePage tab="history" />} />
                  <Route path="leadership" element={<LeadershipPage />} />
                  <Route path="announcements" element={<StudentAnnouncementsPage />} />
                  <Route path="support" element={<StudentSupportPage />} />
                </Route>

                {/* Protected Administrator Portal */}
                <Route path="/admin/login" element={<AdminLoginPage />} />
                <Route path="/admin" element={<AdminLayout />}>
                  <Route index element={<AdminOverviewTab />} />
                  <Route path="students" element={<AdminStudentsTab />} />
                  <Route path="academics" element={<AdminAcademicsTab />} />
                  <Route path="results" element={<AdminResultsTab />} />
                  <Route path="finance" element={<AdminFinanceTab />} />
                  <Route path="leadership" element={<AdminLeadershipTab />} />
                  <Route path="announcements" element={<AdminAnnouncementsTab />} />
                  <Route path="enquiries" element={<AdminEnquiriesTab />} />
                  <Route path="settings" element={<AdminSettingsTab />} />
                  <Route path="audit-logs" element={<AdminAuditLogsTab />} />
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </PortalProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;

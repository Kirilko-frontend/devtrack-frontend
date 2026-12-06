import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';

import { AppLoader } from '@/shared/ui';

import ProtectedRoute from './ProtectedRoute';

// One chunk per page: the log-in page no longer downloads the dashboard charts (recharts)
// or the board, which keeps the first load small for visitors and crawlers.
// The app shell (Sidebar, TopBar, CommandPalette…) is only needed after signing in.
const AppLayout = lazy(() => import('../layouts/AppLayout'));
const LoginPage = lazy(() => import('@/pages/LoginPage'));
const RegisterPage = lazy(() => import('@/pages/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('@/pages/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('@/pages/ResetPasswordPage'));
const DashboardPage = lazy(() => import('@/pages/DashboardPage'));
const CompaniesPage = lazy(() => import('@/pages/CompaniesPage'));
const VacanciesPage = lazy(() => import('@/pages/VacanciesPage'));
const InterviewsPage = lazy(() => import('@/pages/InterviewsPage'));
const ResumesPage = lazy(() => import('@/pages/ResumesPage'));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'));

function AppRouter() {
  return (
    <Suspense fallback={<AppLoader label="Loading page" />}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/" element={<Navigate to={'/dashboard'} replace />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/companies" element={<CompaniesPage />} />
            <Route path="/vacancies" element={<VacanciesPage />} />
            <Route path="/interviews" element={<InterviewsPage />} />
            <Route path="/resumes" element={<ResumesPage />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}

export default AppRouter;

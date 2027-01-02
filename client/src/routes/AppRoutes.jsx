// BookMyTurf/client/src/routes/AppRoutes.jsx
import { Navigate, Route, Routes } from 'react-router';
import ProtectedRoute from './ProtectedRoute.jsx';
import LoginPage from '../pages/auth/LoginPage.jsx';
import RegisterPage from '../pages/auth/RegisterPage.jsx';
import HomePage from '../pages/HomePage.jsx';
import AdminDashboardPage from '../pages/admin/AdminDashboardPage.jsx';
import ManageUsersPage from '../pages/admin/ManageUsersPage.jsx';
import VenueSetupPage from '../pages/owner/VenueSetupPage.jsx';
import PricingPage from '../pages/owner/PricingPage.jsx';
import DiscoverPage from '../pages/player/DiscoverPage.jsx';
import TurfDetailPage from '../pages/player/TurfDetailPage.jsx';

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<ProtectedRoute guestOnly />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<HomePage />} />
      </Route>
      <Route element={<ProtectedRoute roles={['SUPER_ADMIN']} />}>
        <Route path="/admin/organizations" element={<AdminDashboardPage />} />
        <Route path="/admin/users" element={<ManageUsersPage />} />
      </Route>
      <Route element={<ProtectedRoute roles={['TURF_OWNER']} />}>
        <Route path="/owner/turfs" element={<VenueSetupPage />} />
        <Route path="/owner/courts/:courtId/pricing" element={<PricingPage />} />
      </Route>
      <Route path="/turfs" element={<DiscoverPage />} />
      <Route path="/turfs/:venueId" element={<TurfDetailPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
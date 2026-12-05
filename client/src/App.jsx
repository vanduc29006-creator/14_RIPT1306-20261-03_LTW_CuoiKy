import { Navigate, Route, Routes } from 'react-router-dom';
import CanvasPreviewPage from './pages/CanvasPreviewPage';
import ProtectedRoute from './components/common/ProtectedRoute';
import MainLayout from './components/layout/MainLayout';
import DashboardLayout from './components/layout/DashboardLayout';
import HomePage from './pages/HomePage';
import RoomDetailPage from './pages/RoomDetailPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import NotFoundPage from './pages/NotFoundPage';
import LandlordDashboardPage from './pages/landlord/LandlordDashboardPage';
import LandlordRoomsPage from './pages/landlord/LandlordRoomsPage';
import LandlordContractsPage from './pages/landlord/LandlordContractsPage';
import LandlordInvoicesPage from './pages/landlord/LandlordInvoicesPage';
import LandlordRequestsPage from './pages/landlord/LandlordRequestsPage';
import TenantOverviewPage from './pages/tenant/TenantOverviewPage';
import TenantInvoicesPage from './pages/tenant/TenantInvoicesPage';
import TenantRepairsPage from './pages/tenant/TenantRepairsPage';
import { useAuth } from './context/AuthContext';

function RoleRedirect() { const { user } = useAuth(); return <Navigate to={user?.role === 'landlord' ? '/landlord' : '/tenant'} replace />; }

export default function App() {
  return (
    <Routes>
      <Route path="/canvas-preview" element={<CanvasPreviewPage />} />
      <Route element={<MainLayout />}>
        <Route index element={<HomePage />} />
        <Route path="rooms/:id" element={<RoomDetailPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route element={<ProtectedRoute role="landlord" />}>
          <Route path="landlord" element={<DashboardLayout />}>
            <Route index element={<LandlordDashboardPage />} />
            <Route path="rooms" element={<LandlordRoomsPage />} />
            <Route path="contracts" element={<LandlordContractsPage />} />
            <Route path="invoices" element={<LandlordInvoicesPage />} />
            <Route path="requests" element={<LandlordRequestsPage />} />
          </Route>
        </Route>
        <Route element={<ProtectedRoute role="tenant" />}>
          <Route path="tenant" element={<DashboardLayout />}>
            <Route index element={<TenantOverviewPage />} />
            <Route path="invoices" element={<TenantInvoicesPage />} />
            <Route path="requests" element={<TenantRepairsPage />} />
          </Route>
        </Route>
        <Route path="dashboard" element={<RoleRedirect />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

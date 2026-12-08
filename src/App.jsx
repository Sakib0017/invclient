import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute, { RoleGuard } from './components/ProtectedRoute';
import Assets from './pages/Assets';
import Dashboard from './pages/Dashboard';
import Employees from './pages/Employees';
import Login from './pages/Login';
import NewRequisition from './pages/NewRequisition';
import NotFound from './pages/NotFound';
import Profile from './pages/Profile';
import Reports from './pages/Reports';
import RequisitionDetail from './pages/RequisitionDetail';
import Requisitions from './pages/Requisitions';
import Wings from './pages/Wings';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="requisitions" element={<Requisitions />} />
          <Route path="requisitions/new" element={<NewRequisition />} />
          <Route path="requisitions/:id" element={<RequisitionDetail />} />
          <Route path="assets" element={<Assets />} />
          <Route path="wings" element={<Wings />} />
          <Route
            path="employees"
            element={
              <RoleGuard roles={['admin']}>
                <Employees />
              </RoleGuard>
            }
          />
          <Route
            path="reports"
            element={
              <RoleGuard roles={['admin', 'technician']}>
                <Reports />
              </RoleGuard>
            }
          />
          <Route path="profile" element={<Profile />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

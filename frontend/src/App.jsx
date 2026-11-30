import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

import SignInPage from './pages/SignInPage';
import StudentDashboard from './pages/StudentDashboard';
import AdminDashboard from './pages/AdminDashboard';
import ActiveElectionsPage from './pages/ActiveElectionsPage';
import CreateElectionPage from './pages/CreateElectionPage';
import CastVotePage from './pages/CastVotePage';
import ElectionResultsPage from './pages/ElectionResultsPage';
import VotersListPage from './pages/VotersListPage';
import ProfilePage from './pages/ProfilePage';

function ProtectedRoute({ children, roles }) {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !roles.includes(user?.role)) {
    return (
      <Navigate
        to={user?.role === 'admin' ? '/admin/dashboard' : '/student/dashboard'}
        replace
      />
    );
  }

  return children;
}

function HomeRedirect() {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <Navigate
      to={user?.role === 'admin' ? '/admin/dashboard' : '/student/dashboard'}
      replace
    />
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/login" element={<SignInPage />} />

      <Route
        path="/student/dashboard"
        element={
          <ProtectedRoute roles={['student']}>
            <StudentDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute roles={['admin']}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/elections"
        element={
          <ProtectedRoute>
            <ActiveElectionsPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/elections/:id/vote"
        element={
          <ProtectedRoute roles={['student']}>
            <CastVotePage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/elections/:id/results"
        element={
          <ProtectedRoute>
            <ElectionResultsPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/elections/new"
        element={
          <ProtectedRoute roles={['admin']}>
            <CreateElectionPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/voters"
        element={
          <ProtectedRoute roles={['admin']}>
            <VotersListPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<HomeRedirect />} />
    </Routes>
  );
}

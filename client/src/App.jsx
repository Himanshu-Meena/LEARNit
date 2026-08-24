import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { ROLES } from './utils/constants';
import Navbar from './components/layout/Navbar';
import ProtectedRoute from './components/layout/ProtectedRoute';
import Loader from './components/common/Loader';

// Public pages
import Login from './pages/public/Login';
import Signup from './pages/public/Signup';
import PendingApproval from './pages/public/PendingApproval';
import Unauthorized from './pages/public/Unauthorized';

// Trainee pages
import TraineeDashboard from './pages/trainee/Dashboard';
import CourseCatalog from './pages/trainee/CourseCatalog';
import MyCourses from './pages/trainee/MyCourses';
import TakeAssessment from './pages/trainee/TakeAssessment';
import MyCertificates from './pages/trainee/MyCertificates';

// Trainer pages
import TrainerDashboard from './pages/trainer/Dashboard';
import CreateAssessment from './pages/trainer/CreateAssessment';
import ResourceUpload from './pages/trainer/ResourceUpload';

// Admin pages
import AdminDashboard from './pages/admin/Dashboard';
import UserManagement from './pages/admin/UserManagement';
import CreateCourse from './pages/admin/CreateCourse';
import ManageAnnouncements from './pages/admin/ManageAnnouncements';

// Shared pages
import Profile from './pages/shared/Profile';
import CourseDetail from './pages/shared/CourseDetail';

// Layout wrapper for authenticated routes
const AuthenticatedLayout = ({ children }) => (
  <div className="min-h-screen bg-gray-50">
    <Navbar />
    {children}
  </div>
);

function App() {
  const { loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader text="Loading..." />
      </div>
    );
  }

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/pending-approval" element={<PendingApproval />} />
      <Route path="/unauthorized" element={<Unauthorized />} />

      {/* Trainee Routes */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute allowedRoles={[ROLES.TRAINEE, ROLES.TRAINER]}>
            <AuthenticatedLayout>
              {/* Dashboard renders based on role */}
              <RoleBasedDashboard />
            </AuthenticatedLayout>
          </ProtectedRoute>
        }
      />

      {/* Course Routes */}
      <Route
        path="/courses"
        element={
          <ProtectedRoute allowedRoles={[ROLES.TRAINEE]}>
            <AuthenticatedLayout>
              <CourseCatalog />
            </AuthenticatedLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/courses/:id"
        element={
          <ProtectedRoute allowedRoles={[ROLES.TRAINEE, ROLES.TRAINER, ROLES.ADMIN]}>
            <AuthenticatedLayout>
              <CourseDetail />
            </AuthenticatedLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/my-courses"
        element={
          <ProtectedRoute>
            <AuthenticatedLayout>
              <MyCourses />
            </AuthenticatedLayout>
          </ProtectedRoute>
        }
      />

      {/* Trainee-specific */}
      <Route
        path="/assessments/:id/take"
        element={
          <ProtectedRoute allowedRoles={[ROLES.TRAINEE]}>
            <AuthenticatedLayout>
              <TakeAssessment />
            </AuthenticatedLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/certificates"
        element={
          <ProtectedRoute allowedRoles={[ROLES.TRAINEE]}>
            <AuthenticatedLayout>
              <MyCertificates />
            </AuthenticatedLayout>
          </ProtectedRoute>
        }
      />

      {/* Trainer Routes */}
      <Route
        path="/assessments"
        element={
          <ProtectedRoute allowedRoles={[ROLES.TRAINER]}>
            <AuthenticatedLayout>
              <TrainerDashboard />
            </AuthenticatedLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/assessments/create"
        element={
          <ProtectedRoute allowedRoles={[ROLES.TRAINER]}>
            <AuthenticatedLayout>
              <CreateAssessment />
            </AuthenticatedLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/resources"
        element={
          <ProtectedRoute allowedRoles={[ROLES.TRAINER]}>
            <AuthenticatedLayout>
              <ResourceUpload />
            </AuthenticatedLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/resources/upload"
        element={
          <ProtectedRoute allowedRoles={[ROLES.TRAINER]}>
            <AuthenticatedLayout>
              <ResourceUpload />
            </AuthenticatedLayout>
          </ProtectedRoute>
        }
      />

      {/* Admin Routes */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
            <AuthenticatedLayout>
              <AdminDashboard />
            </AuthenticatedLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/users"
        element={
          <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
            <AuthenticatedLayout>
              <UserManagement />
            </AuthenticatedLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/courses"
        element={
          <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
            <AuthenticatedLayout>
              <CreateCourse />
            </AuthenticatedLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/courses/create"
        element={
          <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
            <AuthenticatedLayout>
              <CreateCourse />
            </AuthenticatedLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/assessments"
        element={
          <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
            <AuthenticatedLayout>
              <AdminDashboard />
            </AuthenticatedLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/announcements"
        element={
          <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
            <AuthenticatedLayout>
              <ManageAnnouncements />
            </AuthenticatedLayout>
          </ProtectedRoute>
        }
      />

      {/* Profile (all roles) */}
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <AuthenticatedLayout>
              <Profile />
            </AuthenticatedLayout>
          </ProtectedRoute>
        }
      />

      {/* Default redirect */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

// Role-based dashboard redirect
const RoleBasedDashboard = () => {
  const { user } = useAuth();

  switch (user?.role) {
    case ROLES.TRAINEE:
      return <TraineeDashboard />;
    case ROLES.TRAINER:
      return <TrainerDashboard />;
    case ROLES.ADMIN:
      return <Navigate to="/admin" replace />;
    default:
      return <Navigate to="/login" replace />;
  }
};

export default App;

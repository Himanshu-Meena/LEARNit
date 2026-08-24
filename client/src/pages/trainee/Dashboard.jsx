import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useMyEnrollments, useMyCertificates, useAnnouncements } from '../../hooks/useAuth';
import { BookOpen, Award, FileText, TrendingUp, ArrowRight } from 'lucide-react';
import Loader from '../../components/common/Loader';
import Badge from '../../components/common/Badge';

const TraineeDashboard = () => {
  const { user } = useAuth();
  const { data: enrollmentsData, isLoading: loadingEnrollments } = useMyEnrollments({});
  const { data: certificates, isLoading: loadingCerts } = useMyCertificates();
  const { data: announcements, isLoading: loadingAnnouncements } = useAnnouncements();

  if (loadingEnrollments || loadingCerts || loadingAnnouncements) {
    return <Loader text="Loading dashboard..." />;
  }

  const enrollments = enrollmentsData?.enrollments || [];
  const activeCount = enrollments.filter((e) => e.status === 'enrolled' || e.status === 'in_progress').length;
  const completedCount = enrollments.filter((e) => e.status === 'completed').length;

  return (
    <div className="page-container">
      <div className="mb-8">
        <h1 className="page-title">
          Welcome back, {user?.firstName}!
        </h1>
        <p className="text-gray-600">Continue your learning journey</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-primary-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{activeCount}</p>
              <p className="text-sm text-gray-500">Active Courses</p>
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-accent-100 rounded-lg flex items-center justify-center">
              <Award className="w-5 h-5 text-accent-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{certificates?.length || 0}</p>
              <p className="text-sm text-gray-500">Certificates</p>
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{completedCount}</p>
              <p className="text-sm text-gray-500">Completed</p>
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
              <FileText className="w-5 h-5 text-yellow-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{enrollments.length}</p>
              <p className="text-sm text-gray-500">Total Enrolled</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Enrollments */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">My Courses</h2>
            <Link to="/my-courses" className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1">
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          {enrollments.length === 0 ? (
            <p className="text-gray-500 text-sm">No courses enrolled yet.</p>
          ) : (
            <div className="space-y-3">
              {enrollments.slice(0, 5).map((enrollment) => (
                <div key={enrollment._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">{enrollment.courseId?.title}</p>
                    <p className="text-sm text-gray-500">{enrollment.courseId?.subject}</p>
                  </div>
                  <Badge variant={enrollment.status === 'completed' ? 'success' : 'primary'}>
                    {enrollment.status.replace('_', ' ')}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Announcements */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Announcements</h2>
          </div>
          {announcements?.length === 0 ? (
            <p className="text-gray-500 text-sm">No announcements yet.</p>
          ) : (
            <div className="space-y-3">
              {announcements?.slice(0, 5).map((announcement) => (
                <div key={announcement._id} className="p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant={announcement.type === 'achievement' ? 'success' : 'info'}>
                      {announcement.type}
                    </Badge>
                    <span className="text-xs text-gray-500">
                      {new Date(announcement.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="font-medium text-gray-900">{announcement.title}</p>
                  <p className="text-sm text-gray-600 line-clamp-2">{announcement.body}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TraineeDashboard;

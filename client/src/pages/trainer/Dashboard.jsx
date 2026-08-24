import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTrainerCourses } from '../../hooks/useAuth';
import { BookOpen, Users, FileText, ArrowRight } from 'lucide-react';
import Loader from '../../components/common/Loader';

const TrainerDashboard = () => {
  const { user } = useAuth();
  const { data, isLoading } = useTrainerCourses({});

  if (isLoading) return <Loader text="Loading dashboard..." />;

  const courses = data?.courses || [];

  return (
    <div className="page-container">
      <div className="mb-8">
        <h1 className="page-title">Trainer Dashboard</h1>
        <p className="text-gray-600">Welcome, {user?.firstName}! Manage your courses and assessments.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-primary-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{courses.length}</p>
              <p className="text-sm text-gray-500">My Courses</p>
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-accent-100 rounded-lg flex items-center justify-center">
              <Users className="w-5 h-5 text-accent-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {courses.reduce((sum, c) => sum + (c.enrolledCount || 0), 0)}
              </p>
              <p className="text-sm text-gray-500">Total Trainees</p>
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <FileText className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {courses.filter((c) => c.status === 'active').length}
              </p>
              <p className="text-sm text-gray-500">Active Courses</p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <Link to="/assessments/create" className="card hover:shadow-md transition-shadow text-center">
          <FileText className="w-8 h-8 text-primary-600 mx-auto mb-2" />
          <p className="font-medium text-gray-900">Create Assessment</p>
          <p className="text-sm text-gray-500">Add MCQ questions</p>
        </Link>
        <Link to="/resources/upload" className="card hover:shadow-md transition-shadow text-center">
          <BookOpen className="w-8 h-8 text-accent-600 mx-auto mb-2" />
          <p className="font-medium text-gray-900">Upload Material</p>
          <p className="text-sm text-gray-500">Videos, slides, docs</p>
        </Link>
        <Link to="/profile" className="card hover:shadow-md transition-shadow text-center">
          <Users className="w-8 h-8 text-purple-600 mx-auto mb-2" />
          <p className="font-medium text-gray-900">My Profile</p>
          <p className="text-sm text-gray-500">Update competencies</p>
        </Link>
      </div>

      {/* My Courses */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">My Courses</h2>
          <Link to="/my-courses" className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1">
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        {courses.length === 0 ? (
          <p className="text-gray-500 text-sm">No courses assigned yet.</p>
        ) : (
          <div className="space-y-3">
            {courses.slice(0, 5).map((course) => (
              <div key={course._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">{course.title}</p>
                  <p className="text-sm text-gray-500">{course.enrolledCount} enrolled</p>
                </div>
                <Link to={`/courses/${course._id}`} className="text-primary-600 hover:text-primary-700">
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default TrainerDashboard;

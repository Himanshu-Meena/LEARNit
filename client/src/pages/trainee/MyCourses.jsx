import { Link } from 'react-router-dom';
import { useMyEnrollments } from '../../hooks/useAuth';
import { BookOpen, ArrowRight } from 'lucide-react';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import Badge from '../../components/common/Badge';

const MyCourses = () => {
  const { data, isLoading } = useMyEnrollments({});

  if (isLoading) return <Loader text="Loading your courses..." />;

  const enrollments = data?.enrollments || [];

  return (
    <div className="page-container">
      <h1 className="page-title">My Courses</h1>

      {enrollments.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No courses yet"
          description="Browse the course catalog to enroll in courses"
          action={
            <Link to="/courses" className="btn-primary">
              Browse Courses
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {enrollments.map((enrollment) => (
            <div key={enrollment._id} className="card hover:shadow-md transition-shadow">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="primary">{enrollment.courseId?.subject}</Badge>
                    <Badge variant={
                      enrollment.status === 'completed' ? 'success' :
                      enrollment.status === 'in_progress' ? 'warning' : 'default'
                    }>
                      {enrollment.status.replace('_', ' ')}
                    </Badge>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {enrollment.courseId?.title}
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">
                    Trainer: {enrollment.courseId?.trainerIds?.map((t) => `${t.firstName} ${t.lastName}`).join(', ')}
                  </p>
                  <p className="text-sm text-gray-500">
                    Enrolled: {new Date(enrollment.enrolledAt).toLocaleDateString()}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    to={`/courses/${enrollment.courseId?._id}`}
                    className="btn-primary flex items-center gap-1"
                  >
                    View Course <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>

              {/* Progress bar */}
              <div className="mt-4">
                <div className="flex items-center justify-between text-sm text-gray-500 mb-1">
                  <span>Progress</span>
                  <span>{enrollment.progress || 0}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-primary-600 h-2 rounded-full transition-all"
                    style={{ width: `${enrollment.progress || 0}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyCourses;

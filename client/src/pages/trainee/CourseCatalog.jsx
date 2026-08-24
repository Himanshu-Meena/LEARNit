import { useState } from 'react';
import { useCourseCatalog, useEnrollInCourse } from '../../hooks/useAuth';
import { Search, BookOpen, Users, Calendar, Filter } from 'lucide-react';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import Badge from '../../components/common/Badge';

const CourseCatalog = () => {
  const [filters, setFilters] = useState({ page: 1, limit: 10, search: '', subject: '' });
  const { data, isLoading } = useCourseCatalog(filters);
  const enrollMutation = useEnrollInCourse();

  const handleSearch = (e) => {
    setFilters((prev) => ({ ...prev, search: e.target.value, page: 1 }));
  };

  const handleSubjectFilter = (e) => {
    setFilters((prev) => ({ ...prev, subject: e.target.value, page: 1 }));
  };

  if (isLoading) return <Loader text="Loading courses..." />;

  const courses = data?.courses || [];

  return (
    <div className="page-container">
      <h1 className="page-title">Course Catalog</h1>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search courses..."
            value={filters.search}
            onChange={handleSearch}
            className="input-field pl-10"
          />
        </div>
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Filter by subject..."
            value={filters.subject}
            onChange={handleSubjectFilter}
            className="input-field pl-10 w-full sm:w-64"
          />
        </div>
      </div>

      {/* Course Grid */}
      {courses.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No courses found"
          description="Try adjusting your search or filters"
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => (
            <div key={course._id} className="card hover:shadow-md transition-shadow">
              <div className="flex items-center gap-2 mb-3">
                <Badge variant="primary">{course.subject}</Badge>
                <Badge variant="info">{course.category}</Badge>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{course.title}</h3>
              <p className="text-sm text-gray-600 mb-4 line-clamp-2">{course.description}</p>

              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Users className="w-4 h-4" />
                  <span>
                    {course.trainerIds?.map((t) => `${t.firstName} ${t.lastName}`).join(', ') || 'No trainer assigned'}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Calendar className="w-4 h-4" />
                  <span>
                    {new Date(course.startDate).toLocaleDateString()} - {new Date(course.endDate).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <BookOpen className="w-4 h-4" />
                  <span>{course.enrolledCount}/{course.capacity} enrolled</span>
                </div>
              </div>

              <button
                onClick={() => enrollMutation.mutate(course._id)}
                disabled={course.enrolledCount >= course.capacity || enrollMutation.isPending}
                className="btn-primary w-full"
              >
                {course.enrolledCount >= course.capacity ? 'Full' : 'Enroll Now'}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {data?.pagination?.pages > 1 && (
        <div className="flex justify-center gap-2 mt-8">
          {Array.from({ length: data.pagination.pages }, (_, i) => i + 1).map((page) => (
            <button
              key={page}
              onClick={() => setFilters((prev) => ({ ...prev, page }))}
              className={`px-3 py-1 rounded-lg text-sm font-medium ${
                page === filters.page
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {page}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default CourseCatalog;

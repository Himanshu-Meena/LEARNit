import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import axiosInstance from '../../api/axiosInstance';
import { useAuth } from '../../context/AuthContext';
import { useCourseResources, useCourseAssessments, useCourseFeedback, useSubmitFeedback } from '../../hooks/useAuth';
import { ROLES } from '../../utils/constants';
import { BookOpen, FileText, Users, MessageSquare, Award, Calendar, ArrowLeft } from 'lucide-react';
import Loader from '../../components/common/Loader';
import Badge from '../../components/common/Badge';
import toast from 'react-hot-toast';

const CourseDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [feedbackRating, setFeedbackRating] = useState(5);
  const [feedbackComment, setFeedbackComment] = useState('');

  const { data: course, isLoading } = useQuery({
    queryKey: ['course', id],
    queryFn: async () => {
      const { data } = await axiosInstance.get(`/courses/${id}`);
      return data.course;
    },
  });

  const { data: resources } = useCourseResources(id);
  const { data: assessments } = useCourseAssessments(id);
  const { data: feedbackData } = useCourseFeedback(id);
  const submitFeedbackMutation = useSubmitFeedback();

  if (isLoading) return <Loader text="Loading course..." />;
  if (!course) return <div className="page-container">Course not found</div>;

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BookOpen },
    { id: 'resources', label: 'Resources', icon: FileText },
    { id: 'assessments', label: 'Assessments', icon: FileText },
    { id: 'feedback', label: 'Feedback', icon: MessageSquare },
  ];

  const handleSubmitFeedback = () => {
    submitFeedbackMutation.mutate(
      { courseId: id, rating: feedbackRating, comment: feedbackComment },
      {
        onSuccess: () => {
          setFeedbackComment('');
          setFeedbackRating(5);
        },
      }
    );
  };

  return (
    <div className="page-container">
      <Link to="/courses" className="flex items-center gap-1 text-primary-600 hover:text-primary-700 mb-4">
        <ArrowLeft className="w-4 h-4" /> Back to Courses
      </Link>

      {/* Header */}
      <div className="card mb-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="primary">{course.subject}</Badge>
              <Badge variant="info">{course.category}</Badge>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">{course.title}</h1>
            <p className="text-gray-600 mb-4">{course.description}</p>
            <div className="flex flex-wrap gap-4 text-sm text-gray-500">
              <span className="flex items-center gap-1">
                <Users className="w-4 h-4" />
                {course.trainerIds?.map((t) => `${t.firstName} ${t.lastName}`).join(', ')}
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                {new Date(course.startDate).toLocaleDateString()} - {new Date(course.endDate).toLocaleDateString()}
              </span>
              <span>{course.enrolledCount}/{course.capacity} enrolled</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-gray-200 mb-6 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
              activeTab === tab.id
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-2">About this Course</h2>
          <p className="text-gray-600">{course.description}</p>
          {course.requirements && (
            <div className="mt-4">
              <h3 className="font-medium text-gray-900 mb-1">Requirements</h3>
              <p className="text-gray-600">{course.requirements}</p>
            </div>
          )}
        </div>
      )}

      {activeTab === 'resources' && (
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Learning Resources</h2>
          {!resources || resources.length === 0 ? (
            <p className="text-gray-500">No resources available yet.</p>
          ) : (
            <div className="space-y-3">
              {resources.map((resource) => (
                <div key={resource._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">{resource.title}</p>
                    <p className="text-sm text-gray-500">{resource.type} • {resource.fileName}</p>
                  </div>
                  <a
                    href={resource.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary text-sm"
                  >
                    View
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'assessments' && (
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Assessments</h2>
          {!assessments || assessments.length === 0 ? (
            <p className="text-gray-500">No assessments available yet.</p>
          ) : (
            <div className="space-y-3">
              {assessments.map((assessment) => {
                const isActive = new Date() >= new Date(assessment.deadlineStart) &&
                                 new Date() <= new Date(assessment.deadlineEnd);
                return (
                  <div key={assessment._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">{assessment.title}</p>
                      <p className="text-sm text-gray-500">
                        {assessment.questions?.length} questions • {assessment.totalMarks} marks
                      </p>
                      <p className="text-sm text-gray-500">
                        Due: {new Date(assessment.deadlineEnd).toLocaleString()}
                      </p>
                    </div>
                    {user?.role === ROLES.TRAINEE ? (
                      <Link
                        to={`/assessments/${assessment._id}/take`}
                        className={`btn-primary text-sm ${!isActive ? 'opacity-50 pointer-events-none' : ''}`}
                      >
                        {isActive ? 'Take Assessment' : 'Closed'}
                      </Link>
                    ) : (
                      <Link
                        to={`/assessments/${assessment._id}/results`}
                        className="btn-secondary text-sm"
                      >
                        View Results
                      </Link>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {activeTab === 'feedback' && (
        <div className="space-y-6">
          {/* Feedback Summary */}
          {feedbackData && (
            <div className="card">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Feedback Summary</h2>
              <div className="flex items-center gap-4 mb-4">
                <div className="text-4xl font-bold text-primary-600">{feedbackData.stats?.averageRating || 0}</div>
                <div>
                  <p className="text-sm text-gray-500">Average Rating</p>
                  <p className="text-sm text-gray-500">{feedbackData.stats?.totalFeedback || 0} reviews</p>
                </div>
              </div>
              <div className="space-y-2">
                {feedbackData.feedbacks?.slice(0, 5).map((fb) => (
                  <div key={fb._id} className="p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-yellow-500">{'★'.repeat(fb.rating)}{'☆'.repeat(5 - fb.rating)}</span>
                      {user?.role === ROLES.ADMIN && fb.traineeId?.firstName && (
                        <span className="text-xs text-gray-500">
                          by {fb.traineeId.firstName} {fb.traineeId.lastName}
                        </span>
                      )}
                    </div>
                    {fb.comment && <p className="text-sm text-gray-600">{fb.comment}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Submit Feedback (Trainee only) */}
          {user?.role === ROLES.TRAINEE && (
            <div className="card">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Submit Feedback</h2>
              <div className="space-y-4">
                <div>
                  <label className="label">Rating</label>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        onClick={() => setFeedbackRating(star)}
                        className={`text-2xl ${
                          star <= feedbackRating ? 'text-yellow-500' : 'text-gray-300'
                        }`}
                      >
                        ★
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="label">Comment</label>
                  <textarea
                    value={feedbackComment}
                    onChange={(e) => setFeedbackComment(e.target.value)}
                    className="input-field"
                    rows={3}
                    placeholder="Share your experience..."
                  />
                </div>
                <button
                  onClick={handleSubmitFeedback}
                  disabled={submitFeedbackMutation.isPending}
                  className="btn-primary"
                >
                  {submitFeedbackMutation.isPending ? 'Submitting...' : 'Submit Feedback'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CourseDetail;

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axiosInstance from '../api/axiosInstance';
import toast from 'react-hot-toast';
import { useAuth as useAuthContext } from '../context/AuthContext';

// Re-export context auth for convenience
export { useAuth } from '../context/AuthContext';

// Profile hooks
export const useTraineeProfile = () => {
  return useQuery({
    queryKey: ['traineeProfile'],
    queryFn: async () => {
      const { data } = await axiosInstance.get('/profiles/trainee');
      return data.profile;
    },
  });
};

export const useUpdateTraineeProfile = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (updates) => {
      const { data } = await axiosInstance.put('/profiles/trainee', updates);
      return data.profile;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['traineeProfile'] });
      toast.success('Profile updated successfully');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    },
  });
};

export const useTrainerProfile = () => {
  return useQuery({
    queryKey: ['trainerProfile'],
    queryFn: async () => {
      const { data } = await axiosInstance.get('/profiles/trainer');
      return data.profile;
    },
  });
};

export const useUpdateTrainerProfile = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (updates) => {
      const { data } = await axiosInstance.put('/profiles/trainer', updates);
      return data.profile;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trainerProfile'] });
      toast.success('Profile updated successfully');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    },
  });
};

// Course hooks
export const useCourseCatalog = (filters) => {
  return useQuery({
    queryKey: ['courses', filters],
    queryFn: async () => {
      const { data } = await axiosInstance.get('/courses', { params: filters });
      return data;
    },
  });
};

export const useMyEnrollments = (filters) => {
  return useQuery({
    queryKey: ['enrollments', filters],
    queryFn: async () => {
      const { data } = await axiosInstance.get('/courses/enrollments', { params: filters });
      return data;
    },
  });
};

export const useTrainerCourses = (filters) => {
  return useQuery({
    queryKey: ['trainerCourses', filters],
    queryFn: async () => {
      const { data } = await axiosInstance.get('/courses/mine', { params: filters });
      return data;
    },
  });
};

export const useEnrollInCourse = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (courseId) => {
      const { data } = await axiosInstance.post(`/courses/${courseId}/enroll`);
      return data.enrollment;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      queryClient.invalidateQueries({ queryKey: ['enrollments'] });
      toast.success('Enrolled successfully!');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to enroll');
    },
  });
};

export const useCreateCourse = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (courseData) => {
      const { data } = await axiosInstance.post('/courses', courseData);
      return data.course;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      toast.success('Course created successfully');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to create course');
    },
  });
};

export const useSuggestTrainers = (subject) => {
  return useQuery({
    queryKey: ['suggestTrainers', subject],
    queryFn: async () => {
      const { data } = await axiosInstance.get('/profiles/trainers/suggest', {
        params: { subject },
      });
      return data.trainers;
    },
    enabled: !!subject,
  });
};

// Assessment hooks
export const useCourseAssessments = (courseId) => {
  return useQuery({
    queryKey: ['assessments', courseId],
    queryFn: async () => {
      const { data } = await axiosInstance.get(`/assessments/course/${courseId}`);
      return data.assessments;
    },
    enabled: !!courseId,
  });
};

export const useAssessment = (assessmentId) => {
  return useQuery({
    queryKey: ['assessment', assessmentId],
    queryFn: async () => {
      const { data } = await axiosInstance.get(`/assessments/${assessmentId}`);
      return data.assessment;
    },
    enabled: !!assessmentId,
  });
};

export const useSubmitAssessment = () => {
  return useMutation({
    mutationFn: async ({ assessmentId, answers }) => {
      const { data } = await axiosInstance.post(`/assessments/${assessmentId}/submit`, { answers });
      return data;
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to submit assessment');
    },
  });
};

export const useCreateAssessment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (assessmentData) => {
      const { data } = await axiosInstance.post('/assessments', assessmentData);
      return data.assessment;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assessments'] });
      toast.success('Assessment created successfully');
    },
  });
};

export const useAssessmentResults = (assessmentId) => {
  return useQuery({
    queryKey: ['assessmentResults', assessmentId],
    queryFn: async () => {
      const { data } = await axiosInstance.get(`/assessments/results/${assessmentId}`);
      return data;
    },
    enabled: !!assessmentId,
  });
};

// Resource hooks
export const useCourseResources = (courseId) => {
  return useQuery({
    queryKey: ['resources', courseId],
    queryFn: async () => {
      const { data } = await axiosInstance.get(`/resources/course/${courseId}`);
      return data.resources;
    },
    enabled: !!courseId,
  });
};

export const useUploadResource = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ courseId, type, title, description, file }) => {
      const formData = new FormData();
      formData.append('courseId', courseId);
      formData.append('type', type);
      formData.append('title', title);
      formData.append('description', description);
      formData.append('file', file);
      const { data } = await axiosInstance.post('/resources', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data.resource;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resources'] });
      toast.success('Resource uploaded successfully');
    },
  });
};

// Feedback hooks
export const useSubmitFeedback = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ courseId, rating, comment }) => {
      const { data } = await axiosInstance.post(`/feedback/course/${courseId}`, { rating, comment });
      return data.feedback;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feedback'] });
      toast.success('Feedback submitted successfully');
    },
  });
};

export const useCourseFeedback = (courseId) => {
  return useQuery({
    queryKey: ['feedback', courseId],
    queryFn: async () => {
      const { data } = await axiosInstance.get(`/feedback/course/${courseId}`);
      return data;
    },
    enabled: !!courseId,
  });
};

// Certificate hooks
export const useMyCertificates = () => {
  return useQuery({
    queryKey: ['certificates'],
    queryFn: async () => {
      const { data } = await axiosInstance.get('/certificates/mine');
      return data.certificates;
    },
  });
};

// Admin hooks
export const useAdminStats = () => {
  return useQuery({
    queryKey: ['adminStats'],
    queryFn: async () => {
      const { data } = await axiosInstance.get('/admin/stats/overview');
      return data.stats;
    },
  });
};

export const usePendingUsers = () => {
  return useQuery({
    queryKey: ['pendingUsers'],
    queryFn: async () => {
      const { data } = await axiosInstance.get('/admin/users/pending');
      return data;
    },
  });
};

export const useApproveUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (userId) => {
      const { data } = await axiosInstance.patch(`/admin/users/${userId}/approve`);
      return data.user;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pendingUsers'] });
      queryClient.invalidateQueries({ queryKey: ['allUsers'] });
      toast.success('User approved');
    },
  });
};

export const useRejectUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (userId) => {
      const { data } = await axiosInstance.patch(`/admin/users/${userId}/reject`);
      return data.user;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pendingUsers'] });
      queryClient.invalidateQueries({ queryKey: ['allUsers'] });
      toast.success('User rejected');
    },
  });
};

export const useAllUsers = (filters) => {
  return useQuery({
    queryKey: ['allUsers', filters],
    queryFn: async () => {
      const { data } = await axiosInstance.get('/admin/users', { params: filters });
      return data;
    },
  });
};

// Announcement hooks
export const useAnnouncements = () => {
  return useQuery({
    queryKey: ['announcements'],
    queryFn: async () => {
      const { data } = await axiosInstance.get('/announcements');
      return data.announcements;
    },
  });
};

export const useCreateAnnouncement = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (announcementData) => {
      const { data } = await axiosInstance.post('/announcements', announcementData);
      return data.announcement;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['announcements'] });
      toast.success('Announcement published');
    },
  });
};

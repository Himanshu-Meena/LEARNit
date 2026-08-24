import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useCreateCourse, useSuggestTrainers } from '../../hooks/useAuth';
import { Loader2, UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';

const courseSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  subject: z.string().min(1, 'Subject is required'),
  category: z.string().optional(),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().min(1, 'End date is required'),
  capacity: z.number().int().min(1, 'Capacity must be at least 1'),
  requirements: z.string().optional(),
});

const CreateCourse = () => {
  const navigate = useNavigate();
  const createMutation = useCreateCourse();
  const [subject, setSubject] = useState('');
  const { data: suggestedTrainers } = useSuggestTrainers(subject);
  const [selectedTrainers, setSelectedTrainers] = useState([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(courseSchema),
    defaultValues: { capacity: 30 },
  });

  const onSubmit = async (data) => {
    try {
      await createMutation.mutateAsync({
        ...data,
        trainerIds: selectedTrainers,
      });
      navigate('/admin/courses');
    } catch (error) {
      // Handled by mutation
    }
  };

  const toggleTrainer = (trainerId) => {
    setSelectedTrainers((prev) =>
      prev.includes(trainerId) ? prev.filter((id) => id !== trainerId) : [...prev, trainerId]
    );
  };

  return (
    <div className="page-container max-w-3xl mx-auto">
      <h1 className="page-title">Create Course</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Course Details</h2>
          <div className="space-y-4">
            <div>
              <label className="label">Title *</label>
              <input {...register('title')} className="input-field" placeholder="Course title" />
              {errors.title && <p className="error-text">{errors.title.message}</p>}
            </div>
            <div>
              <label className="label">Description *</label>
              <textarea {...register('description')} className="input-field" rows={4} placeholder="Course description" />
              {errors.description && <p className="error-text">{errors.description.message}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Subject *</label>
                <input
                  {...register('subject')}
                  className="input-field"
                  onChange={(e) => {
                    register('subject').onChange(e);
                    setSubject(e.target.value);
                  }}
                  placeholder="e.g., Web Development"
                />
                {errors.subject && <p className="error-text">{errors.subject.message}</p>}
              </div>
              <div>
                <label className="label">Category</label>
                <input {...register('category')} className="input-field" placeholder="e.g., Technical" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Start Date *</label>
                <input type="datetime-local" {...register('startDate')} className="input-field" />
                {errors.startDate && <p className="error-text">{errors.startDate.message}</p>}
              </div>
              <div>
                <label className="label">End Date *</label>
                <input type="datetime-local" {...register('endDate')} className="input-field" />
                {errors.endDate && <p className="error-text">{errors.endDate.message}</p>}
              </div>
            </div>
            <div>
              <label className="label">Capacity *</label>
              <input
                type="number"
                {...register('capacity', { valueAsNumber: true })}
                className="input-field w-32"
                min="1"
              />
              {errors.capacity && <p className="error-text">{errors.capacity.message}</p>}
            </div>
            <div>
              <label className="label">Requirements</label>
              <textarea {...register('requirements')} className="input-field" rows={2} />
            </div>
          </div>
        </div>

        {/* Trainer Suggestion */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <UserPlus className="w-5 h-5" />
            Assign Trainers
          </h2>
          <p className="text-sm text-gray-500 mb-4">
            Enter a subject above to see matching trainers based on competencies
          </p>

          {suggestedTrainers && suggestedTrainers.length > 0 ? (
            <div className="space-y-2">
              {suggestedTrainers.map((trainer) => (
                <label
                  key={trainer._id}
                  className={`flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition-colors ${
                    selectedTrainers.includes(trainer.userId?._id)
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selectedTrainers.includes(trainer.userId?._id)}
                    onChange={() => toggleTrainer(trainer.userId?._id)}
                    className="rounded text-primary-600"
                  />
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">
                      {trainer.userId?.firstName} {trainer.userId?.lastName}
                    </p>
                    <p className="text-sm text-gray-500">{trainer.competencies?.join(', ')}</p>
                  </div>
                </label>
              ))}
            </div>
          ) : subject ? (
            <p className="text-sm text-gray-500">No trainers found matching this subject</p>
          ) : (
            <p className="text-sm text-gray-500">Type a subject to see suggested trainers</p>
          )}
        </div>

        <button
          type="submit"
          disabled={createMutation.isPending}
          className="btn-primary w-full flex items-center justify-center gap-2"
        >
          {createMutation.isPending ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Creating...
            </>
          ) : (
            'Create Course'
          )}
        </button>
      </form>
    </div>
  );
};

export default CreateCourse;

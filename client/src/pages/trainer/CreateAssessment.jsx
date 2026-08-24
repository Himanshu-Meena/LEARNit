import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useCreateAssessment, useTrainerCourses } from '../../hooks/useAuth';
import { Plus, Trash2, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

const assessmentSchema = z.object({
  courseId: z.string().min(1, 'Course is required'),
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  deadlineStart: z.string().min(1, 'Start date is required'),
  deadlineEnd: z.string().min(1, 'End date is required'),
  allowMultipleAttempts: z.boolean().optional().default(false),
  maxAttempts: z.number().int().min(1).max(10).optional().default(1),
  showResultsAfterDeadline: z.boolean().optional().default(false),
});

const CreateAssessment = () => {
  const navigate = useNavigate();
  const { data: coursesData } = useTrainerCourses({});
  const createMutation = useCreateAssessment();

  const [questions, setQuestions] = useState([
    { questionText: '', options: ['', ''], correctOptionIndex: 0, marks: 1 },
  ]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(assessmentSchema),
  });

  const addQuestion = () => {
    setQuestions((prev) => [
      ...prev,
      { questionText: '', options: ['', ''], correctOptionIndex: 0, marks: 1 },
    ]);
  };

  const removeQuestion = (index) => {
    if (questions.length === 1) return;
    setQuestions((prev) => prev.filter((_, i) => i !== index));
  };

  const updateQuestion = (index, field, value) => {
    setQuestions((prev) =>
      prev.map((q, i) => (i === index ? { ...q, [field]: value } : q))
    );
  };

  const addOption = (questionIndex) => {
    setQuestions((prev) =>
      prev.map((q, i) =>
        i === questionIndex ? { ...q, options: [...q.options, ''] } : q
      )
    );
  };

  const removeOption = (questionIndex, optionIndex) => {
    setQuestions((prev) =>
      prev.map((q, i) =>
        i === questionIndex
          ? { ...q, options: q.options.filter((_, oi) => oi !== optionIndex) }
          : q
      )
    );
  };

  const onSubmit = async (data) => {
    if (questions.some((q) => !q.questionText || q.options.some((o) => !o))) {
      toast.error('Please fill in all questions and options');
      return;
    }

    try {
      await createMutation.mutateAsync({
        ...data,
        questions: questions.map((q) => ({
          ...q,
          correctOptionIndex: parseInt(q.correctOptionIndex),
        })),
      });
      navigate('/assessments');
    } catch (error) {
      // Error handled by mutation
    }
  };

  const courses = coursesData?.courses || [];

  return (
    <div className="page-container max-w-3xl mx-auto">
      <h1 className="page-title">Create Assessment</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Basic Info */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Assessment Details</h2>
          <div className="space-y-4">
            <div>
              <label className="label">Course *</label>
              <select {...register('courseId')} className="input-field">
                <option value="">Select a course</option>
                {courses.map((c) => (
                  <option key={c._id} value={c._id}>{c.title}</option>
                ))}
              </select>
              {errors.courseId && <p className="error-text">{errors.courseId.message}</p>}
            </div>
            <div>
              <label className="label">Title *</label>
              <input {...register('title')} className="input-field" placeholder="Assessment title" />
              {errors.title && <p className="error-text">{errors.title.message}</p>}
            </div>
            <div>
              <label className="label">Description</label>
              <textarea {...register('description')} className="input-field" rows={2} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Start Date *</label>
                <input type="datetime-local" {...register('deadlineStart')} className="input-field" />
                {errors.deadlineStart && <p className="error-text">{errors.deadlineStart.message}</p>}
              </div>
              <div>
                <label className="label">End Date *</label>
                <input type="datetime-local" {...register('deadlineEnd')} className="input-field" />
                {errors.deadlineEnd && <p className="error-text">{errors.deadlineEnd.message}</p>}
              </div>
            </div>
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2">
                <input type="checkbox" {...register('allowMultipleAttempts')} className="rounded" />
                <span className="text-sm">Allow multiple attempts</span>
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" {...register('showResultsAfterDeadline')} className="rounded" />
                <span className="text-sm">Show results after deadline</span>
              </label>
            </div>
          </div>
        </div>

        {/* Questions */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Questions</h2>
            <button type="button" onClick={addQuestion} className="btn-secondary flex items-center gap-1 text-sm">
              <Plus className="w-4 h-4" /> Add Question
            </button>
          </div>

          <div className="space-y-6">
            {questions.map((q, qIndex) => (
              <div key={qIndex} className="p-4 border border-gray-200 rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <span className="font-medium text-gray-700">Question {qIndex + 1}</span>
                  {questions.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeQuestion(qIndex)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <input
                  type="text"
                  placeholder="Enter question text"
                  value={q.questionText}
                  onChange={(e) => updateQuestion(qIndex, 'questionText', e.target.value)}
                  className="input-field mb-3"
                />

                <div className="space-y-2">
                  {q.options.map((opt, oIndex) => (
                    <div key={oIndex} className="flex items-center gap-2">
                      <input
                        type="radio"
                        name={`correct-${qIndex}`}
                        checked={q.correctOptionIndex === oIndex}
                        onChange={() => updateQuestion(qIndex, 'correctOptionIndex', oIndex)}
                        className="text-primary-600"
                      />
                      <input
                        type="text"
                        placeholder={`Option ${oIndex + 1}`}
                        value={opt}
                        onChange={(e) => {
                          const newOptions = [...q.options];
                          newOptions[oIndex] = e.target.value;
                          updateQuestion(qIndex, 'options', newOptions);
                        }}
                        className="input-field flex-1"
                      />
                      {q.options.length > 2 && (
                        <button
                          type="button"
                          onClick={() => removeOption(qIndex, oIndex)}
                          className="text-red-400 hover:text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => addOption(qIndex)}
                  className="mt-2 text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1"
                >
                  <Plus className="w-4 h-4" /> Add Option
                </button>

                <div className="mt-3">
                  <label className="text-sm text-gray-600">Marks:</label>
                  <input
                    type="number"
                    min="1"
                    value={q.marks}
                    onChange={(e) => updateQuestion(qIndex, 'marks', parseInt(e.target.value) || 1)}
                    className="input-field w-20 ml-2"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Submit */}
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
            'Create Assessment'
          )}
        </button>
      </form>
    </div>
  );
};

export default CreateAssessment;

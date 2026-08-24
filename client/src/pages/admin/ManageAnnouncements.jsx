import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useCreateAnnouncement } from '../../hooks/useAuth';
import { Bell, Megaphone, Award, FileText, Loader2 } from 'lucide-react';
import { ANNOUNCEMENT_TYPE, TARGET_ROLE } from '../../utils/constants';
import toast from 'react-hot-toast';
import Modal from '../../components/common/Modal';

const announcementSchema = z.object({
  type: z.enum(Object.values(ANNOUNCEMENT_TYPE)),
  title: z.string().min(1, 'Title is required'),
  body: z.string().min(1, 'Body is required'),
  targetRole: z.enum(Object.values(TARGET_ROLE)),
});

const ManageAnnouncements = () => {
  const [showModal, setShowModal] = useState(false);
  const createMutation = useCreateAnnouncement();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(announcementSchema),
    defaultValues: { type: 'announcement', targetRole: 'all' },
  });

  const onSubmit = async (data) => {
    try {
      await createMutation.mutateAsync(data);
      reset();
      setShowModal(false);
    } catch (error) {
      // Handled by mutation
    }
  };

  const typeIcons = {
    announcement: Megaphone,
    notification: Bell,
    achievement: Award,
    'new-content': FileText,
  };

  return (
    <div className="page-container">
      <div className="flex items-center justify-between mb-8">
        <h1 className="page-title mb-0">Announcements</h1>
        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
          <Bell className="w-4 h-4" />
          New Announcement
        </button>
      </div>

      {/* Announcement Types */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {Object.values(ANNOUNCEMENT_TYPE).map((type) => {
          const Icon = typeIcons[type];
          return (
            <div key={type} className="card text-center">
              <Icon className="w-8 h-8 text-primary-600 mx-auto mb-2" />
              <p className="font-medium text-gray-900 capitalize">{type.replace('-', ' ')}</p>
            </div>
          );
        })}
      </div>

      {/* Create Modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="New Announcement" size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="label">Type *</label>
            <select {...register('type')} className="input-field">
              {Object.values(ANNOUNCEMENT_TYPE).map((type) => (
                <option key={type} value={type}>{type.replace('-', ' ')}</option>
              ))}
            </select>
            {errors.type && <p className="error-text">{errors.type.message}</p>}
          </div>
          <div>
            <label className="label">Title *</label>
            <input {...register('title')} className="input-field" placeholder="Announcement title" />
            {errors.title && <p className="error-text">{errors.title.message}</p>}
          </div>
          <div>
            <label className="label">Body *</label>
            <textarea {...register('body')} className="input-field" rows={4} placeholder="Announcement content" />
            {errors.body && <p className="error-text">{errors.body.message}</p>}
          </div>
          <div>
            <label className="label">Target Audience</label>
            <select {...register('targetRole')} className="input-field">
              <option value="all">All Users</option>
              <option value="trainee">Trainees Only</option>
              <option value="trainer">Trainers Only</option>
            </select>
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">
              Cancel
            </button>
            <button
              type="submit"
              disabled={createMutation.isPending}
              className="btn-primary flex items-center gap-2"
            >
              {createMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Publishing...
                </>
              ) : (
                'Publish'
              )}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ManageAnnouncements;

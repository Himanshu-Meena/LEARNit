import { useState } from 'react';
import { useTrainerCourses, useUploadResource } from '../../hooks/useAuth';
import { Upload, FileText, Video, Presentation, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

const ResourceUpload = () => {
  const { data: coursesData } = useTrainerCourses({});
  const uploadMutation = useUploadResource();
  const [formData, setFormData] = useState({
    courseId: '',
    type: 'document',
    title: '',
    description: '',
  });
  const [file, setFile] = useState(null);

  const courses = coursesData?.courses || [];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!file) {
      toast.error('Please select a file');
      return;
    }
    if (!formData.courseId || !formData.title) {
      toast.error('Please fill in all required fields');
      return;
    }
    uploadMutation.mutate({ ...formData, file });
  };

  const typeIcons = { video: Video, presentation: Presentation, document: FileText };

  return (
    <div className="page-container max-w-2xl mx-auto">
      <h1 className="page-title">Upload Resource</h1>

      <form onSubmit={handleSubmit} className="card space-y-6">
        <div>
          <label className="label">Course *</label>
          <select
            value={formData.courseId}
            onChange={(e) => setFormData({ ...formData, courseId: e.target.value })}
            className="input-field"
          >
            <option value="">Select a course</option>
            {courses.map((c) => (
              <option key={c._id} value={c._id}>{c.title}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="label">Resource Type *</label>
          <div className="grid grid-cols-3 gap-3">
            {[
              { value: 'document', label: 'Document', icon: FileText },
              { value: 'video', label: 'Video', icon: Video },
              { value: 'presentation', label: 'Presentation', icon: Presentation },
            ].map((type) => (
              <label
                key={type.value}
                className={`flex flex-col items-center gap-2 p-4 border-2 rounded-lg cursor-pointer transition-colors ${
                  formData.type === type.value
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <input
                  type="radio"
                  value={type.value}
                  checked={formData.type === type.value}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="sr-only"
                />
                <type.icon className="w-6 h-6 text-gray-600" />
                <span className="text-sm font-medium">{type.label}</span>
              </label>
            ))}
          </div>
        </div>

        <div>
          <label className="label">Title *</label>
          <input
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            className="input-field"
            placeholder="Resource title"
          />
        </div>

        <div>
          <label className="label">Description</label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="input-field"
            rows={2}
          />
        </div>

        <div>
          <label className="label">File *</label>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-primary-400 transition-colors">
            <input
              type="file"
              onChange={(e) => setFile(e.target.files[0])}
              className="hidden"
              id="file-upload"
              accept=".pdf,.ppt,.pptx,.doc,.docx,.mp4,.mov,.webm"
            />
            <label htmlFor="file-upload" className="cursor-pointer">
              <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              {file ? (
                <p className="text-sm text-gray-700">{file.name}</p>
              ) : (
                <>
                  <p className="text-sm text-gray-600">Click to upload or drag and drop</p>
                  <p className="text-xs text-gray-500 mt-1">PDF, PPT, DOC, MP4 (max 200MB video, 20MB docs)</p>
                </>
              )}
            </label>
          </div>
        </div>

        <button
          type="submit"
          disabled={uploadMutation.isPending}
          className="btn-primary w-full flex items-center justify-center gap-2"
        >
          {uploadMutation.isPending ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Uploading...
            </>
          ) : (
            <>
              <Upload className="w-4 h-4" />
              Upload Resource
            </>
          )}
        </button>
      </form>
    </div>
  );
};

export default ResourceUpload;

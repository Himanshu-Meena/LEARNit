import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  useTraineeProfile, useUpdateTraineeProfile,
  useTrainerProfile, useUpdateTrainerProfile
} from '../../hooks/useAuth';
import { ROLES } from '../../utils/constants';
import { User, Plus, Trash2, Save, Loader2 } from 'lucide-react';
import Loader from '../../components/common/Loader';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user } = useAuth();
  const isTrainee = user?.role === ROLES.TRAINEE;
  const isTrainer = user?.role === ROLES.TRAINER;

  const { data: traineeProfile, isLoading: loadingTrainee } = useTraineeProfile();
  const { data: trainerProfile, isLoading: loadingTrainer } = useTrainerProfile();
  const updateTraineeMutation = useUpdateTraineeProfile();
  const updateTrainerMutation = useUpdateTrainerProfile();

  const [formData, setFormData] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isTrainee && traineeProfile) {
      setFormData({
        bio: traineeProfile.bio || '',
        phone: traineeProfile.phone || '',
        qualifications: traineeProfile.qualifications || [],
        workExperience: traineeProfile.workExperience || [],
        interests: traineeProfile.interests || [],
        skills: traineeProfile.skills || [],
      });
    } else if (isTrainer && trainerProfile) {
      setFormData({
        bio: trainerProfile.bio || '',
        phone: trainerProfile.phone || '',
        competencies: trainerProfile.competencies || [],
        specializations: trainerProfile.specializations || [],
        yearsOfExperience: trainerProfile.yearsOfExperience || 0,
      });
    }
  }, [traineeProfile, trainerProfile, isTrainee, isTrainer]);

  if ((isTrainee && loadingTrainee) || (isTrainer && loadingTrainer)) {
    return <Loader text="Loading profile..." />;
  }

  const handleSave = async () => {
    setSaving(true);
    try {
      if (isTrainee) {
        await updateTraineeMutation.mutateAsync(formData);
      } else if (isTrainer) {
        await updateTrainerMutation.mutateAsync(formData);
      }
    } catch (error) {
      // Handled by mutation
    } finally {
      setSaving(false);
    }
  };

  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const addListItem = (field, template) => {
    setFormData((prev) => ({ ...prev, [field]: [...(prev[field] || []), template] }));
  };

  const removeListItem = (field, index) => {
    setFormData((prev) => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index),
    }));
  };

  const updateListItem = (field, index, updates) => {
    setFormData((prev) => ({
      ...prev,
      [field]: prev[field].map((item, i) => (i === index ? { ...item, ...updates } : item)),
    }));
  };

  const updateSimpleList = (field, index, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: prev[field].map((item, i) => (i === index ? value : item)),
    }));
  };

  return (
    <div className="page-container max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="page-title mb-0">My Profile</h1>
        <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Save Changes
        </button>
      </div>

      {/* Basic Info */}
      <div className="card mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <User className="w-5 h-5" />
          Basic Information
        </h2>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">First Name</label>
              <input value={user?.firstName || ''} disabled className="input-field bg-gray-50" />
            </div>
            <div>
              <label className="label">Last Name</label>
              <input value={user?.lastName || ''} disabled className="input-field bg-gray-50" />
            </div>
          </div>
          <div>
            <label className="label">Email</label>
            <input value={user?.email || ''} disabled className="input-field bg-gray-50" />
          </div>
          <div>
            <label className="label">Phone</label>
            <input
              value={formData.phone || ''}
              onChange={(e) => updateField('phone', e.target.value)}
              className="input-field"
              placeholder="Phone number"
            />
          </div>
          <div>
            <label className="label">Bio</label>
            <textarea
              value={formData.bio || ''}
              onChange={(e) => updateField('bio', e.target.value)}
              className="input-field"
              rows={3}
              placeholder="Tell us about yourself"
            />
          </div>
        </div>
      </div>

      {/* Trainee-specific fields */}
      {isTrainee && (
        <>
          {/* Qualifications */}
          <div className="card mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Qualifications</h2>
              <button
                onClick={() => addListItem('qualifications', { degree: '', institution: '', year: '', field: '' })}
                className="btn-secondary text-sm flex items-center gap-1"
              >
                <Plus className="w-4 h-4" /> Add
              </button>
            </div>
            {formData.qualifications?.map((q, i) => (
              <div key={i} className="flex gap-3 mb-3 p-3 bg-gray-50 rounded-lg">
                <div className="flex-1 grid grid-cols-2 gap-2">
                  <input
                    value={q.degree}
                    onChange={(e) => updateListItem('qualifications', i, { degree: e.target.value })}
                    className="input-field"
                    placeholder="Degree"
                  />
                  <input
                    value={q.institution}
                    onChange={(e) => updateListItem('qualifications', i, { institution: e.target.value })}
                    className="input-field"
                    placeholder="Institution"
                  />
                  <input
                    value={q.year || ''}
                    onChange={(e) => updateListItem('qualifications', i, { year: e.target.value })}
                    className="input-field"
                    placeholder="Year"
                    type="number"
                  />
                  <input
                    value={q.field || ''}
                    onChange={(e) => updateListItem('qualifications', i, { field: e.target.value })}
                    className="input-field"
                    placeholder="Field"
                  />
                </div>
                <button onClick={() => removeListItem('qualifications', i)} className="text-red-400 hover:text-red-600">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Skills */}
          <div className="card mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Skills</h2>
              <button
                onClick={() => addListItem('skills', '')}
                className="btn-secondary text-sm flex items-center gap-1"
              >
                <Plus className="w-4 h-4" /> Add
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.skills?.map((skill, i) => (
                <div key={i} className="flex items-center gap-1 bg-primary-100 rounded-full px-3 py-1">
                  <input
                    value={skill}
                    onChange={(e) => updateSimpleList('skills', i, e.target.value)}
                    className="bg-transparent border-none outline-none text-sm w-24"
                    placeholder="Skill"
                  />
                  <button onClick={() => removeListItem('skills', i)} className="text-red-400 hover:text-red-600">
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Interests */}
          <div className="card mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Interests</h2>
              <button
                onClick={() => addListItem('interests', '')}
                className="btn-secondary text-sm flex items-center gap-1"
              >
                <Plus className="w-4 h-4" /> Add
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.interests?.map((interest, i) => (
                <div key={i} className="flex items-center gap-1 bg-accent-100 rounded-full px-3 py-1">
                  <input
                    value={interest}
                    onChange={(e) => updateSimpleList('interests', i, e.target.value)}
                    className="bg-transparent border-none outline-none text-sm w-24"
                    placeholder="Interest"
                  />
                  <button onClick={() => removeListItem('interests', i)} className="text-red-400 hover:text-red-600">
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Trainer-specific fields */}
      {isTrainer && (
        <>
          {/* Competencies */}
          <div className="card mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Competencies</h2>
              <button
                onClick={() => addListItem('competencies', '')}
                className="btn-secondary text-sm flex items-center gap-1"
              >
                <Plus className="w-4 h-4" /> Add
              </button>
            </div>
            <p className="text-sm text-gray-500 mb-3">Subject tags that define your expertise</p>
            <div className="flex flex-wrap gap-2">
              {formData.competencies?.map((comp, i) => (
                <div key={i} className="flex items-center gap-1 bg-primary-100 rounded-full px-3 py-1">
                  <input
                    value={comp}
                    onChange={(e) => updateSimpleList('competencies', i, e.target.value)}
                    className="bg-transparent border-none outline-none text-sm w-32"
                    placeholder="Competency"
                  />
                  <button onClick={() => removeListItem('competencies', i)} className="text-red-400 hover:text-red-600">
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Years of Experience */}
          <div className="card mb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Experience</h2>
            <div>
              <label className="label">Years of Experience</label>
              <input
                type="number"
                value={formData.yearsOfExperience || 0}
                onChange={(e) => updateField('yearsOfExperience', parseInt(e.target.value) || 0)}
                className="input-field w-32"
                min="0"
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Profile;

import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useProfile } from '../../context/ProfileContext';
import { formatMonthYear, formatInputDate } from '../../utils/dateFormatter';
import { Plus, Edit, Trash2, X, Briefcase, Calendar, MapPin, AlertCircle } from 'lucide-react';

const ExperienceSection = () => {
  const { profile, addExperience, editExperience, deleteExperience } = useProfile();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors }
  } = useForm();

  const isCurrent = watch('current');

  // Pre-fill form when editing
  useEffect(() => {
    if (editingItem) {
      reset({
        company: editingItem.company,
        position: editingItem.position,
        location: editingItem.location,
        startDate: formatInputDate(editingItem.startDate),
        endDate: editingItem.endDate ? formatInputDate(editingItem.endDate) : '',
        current: editingItem.current || false,
        // Convert array of bullet points back to newline-separated text
        responsibilities: editingItem.responsibilities ? editingItem.responsibilities.join('\n') : '',
        achievements: editingItem.achievements ? editingItem.achievements.join('\n') : '',
        // Convert technologies array back to comma-separated text
        technologies: editingItem.technologies ? editingItem.technologies.join(', ') : '',
      });
    } else {
      reset({
        company: '',
        position: '',
        location: '',
        startDate: '',
        endDate: '',
        current: false,
        responsibilities: '',
        achievements: '',
        technologies: '',
      });
    }
  }, [editingItem, reset, modalOpen]);

  useEffect(() => {
    if (isCurrent) {
      setValue('endDate', '');
    }
  }, [isCurrent, setValue]);

  const handleOpenAddModal = () => {
    setEditingItem(null);
    setModalOpen(true);
  };

  const handleOpenEditModal = (item) => {
    setEditingItem(item);
    setModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this experience entry?')) {
      await deleteExperience(id);
    }
  };

  const onSubmit = async (data) => {
    // Process textareas split by newline
    const responsibilities = data.responsibilities
      ? data.responsibilities.split('\n').map((line) => line.trim()).filter((line) => line !== '')
      : [];
    const achievements = data.achievements
      ? data.achievements.split('\n').map((line) => line.trim()).filter((line) => line !== '')
      : [];
    const technologies = data.technologies
      ? data.technologies.split(',').map((tech) => tech.trim()).filter((tech) => tech !== '')
      : [];

    const formattedData = {
      ...data,
      responsibilities,
      achievements,
      technologies,
    };

    let res;
    if (editingItem) {
      res = await editExperience(editingItem._id, formattedData);
    } else {
      res = await addExperience(formattedData);
    }

    if (res.success) {
      setModalOpen(false);
      setEditingItem(null);
    }
  };

  const experienceList = profile?.experience || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-dark-border/30">
        <div>
          <h3 className="text-lg font-bold text-white">Work Experience</h3>
          <p className="text-xs text-dark-muted">Log your professional history and full-time employment roles.</p>
        </div>
        <button
          onClick={handleOpenAddModal}
          className="py-2 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition-all duration-200 flex items-center gap-1.5 shadow-lg shadow-indigo-600/20"
        >
          <Plus className="w-4 h-4" />
          <span>Add Experience</span>
        </button>
      </div>

      {/* Experience List */}
      {experienceList.length === 0 ? (
        <div className="glass-panel rounded-xl p-8 border border-dark-border/20 text-center flex flex-col items-center justify-center space-y-3">
          <Briefcase className="w-12 h-12 text-dark-muted/40" />
          <div>
            <p className="text-sm font-semibold text-white">No experience added</p>
            <p className="text-xs text-dark-muted mt-1">Add details about your past or current professional roles.</p>
          </div>
          <button
            onClick={handleOpenAddModal}
            className="py-1.5 px-3 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border border-indigo-500/20 text-xs font-semibold"
          >
            Add Now
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {experienceList.map((exp) => (
            <div
              key={exp._id}
              className="glass-panel rounded-xl p-6 border border-dark-border/20 hover:border-indigo-500/20 transition-all duration-200 group relative"
            >
              {/* Action Buttons */}
              <div className="absolute top-6 right-6 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => handleOpenEditModal(exp)}
                  className="p-1.5 rounded-md hover:bg-indigo-500/10 text-dark-muted hover:text-white transition-colors"
                >
                  <Edit className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleDelete(exp._id)}
                  className="p-1.5 rounded-md hover:bg-red-500/10 text-dark-muted hover:text-red-400 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Title & Organization */}
              <div className="flex items-start gap-4">
                <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 shrink-0">
                  <Briefcase className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-base font-bold text-white group-hover:text-indigo-400 transition-colors">
                    {exp.position}
                  </h4>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-dark-muted">
                    <span className="font-semibold text-slate-300">{exp.company}</span>
                    {exp.location && (
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-indigo-400" /> {exp.location}
                      </span>
                    )}
                    <span className="flex items-center gap-1 font-medium">
                      <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                      {formatMonthYear(exp.startDate)} - {exp.current ? 'Present' : formatMonthYear(exp.endDate)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Responsibilities */}
              {exp.responsibilities?.length > 0 && (
                <div className="mt-4 space-y-1.5">
                  <h5 className="text-[10px] uppercase font-bold text-indigo-400 tracking-wider">Responsibilities</h5>
                  <ul className="list-disc pl-5 text-xs text-dark-muted space-y-1 leading-relaxed">
                    {exp.responsibilities.map((resp, i) => (
                      <li key={i}>{resp}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Achievements */}
              {exp.achievements?.length > 0 && (
                <div className="mt-3 space-y-1.5">
                  <h5 className="text-[10px] uppercase font-bold text-teal-400 tracking-wider">Key Achievements</h5>
                  <ul className="list-disc pl-5 text-xs text-dark-muted space-y-1 leading-relaxed">
                    {exp.achievements.map((ach, i) => (
                      <li key={i}>{ach}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Technologies */}
              {exp.technologies?.length > 0 && (
                <div className="mt-4 pt-4 border-t border-dark-border/20 flex flex-wrap gap-1.5">
                  {exp.technologies.map((tech, i) => (
                    <span
                      key={i}
                      className="px-2 py-0.5 rounded bg-dark-bg text-dark-muted text-[10px] border border-dark-border/30"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Modal Form */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-lg glass-panel rounded-2xl p-6 shadow-glass relative border border-dark-border/50 max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-dark-border/30 text-dark-muted hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-white mb-5">
              {editingItem ? 'Edit Work Experience' : 'Add Work Experience'}
            </h3>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Job Title */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-dark-muted">Job Title / Position</label>
                <input
                  type="text"
                  placeholder="e.g. Senior Frontend Developer"
                  className={`w-full px-3 py-2 rounded-lg glass-input text-xs ${
                    errors.position ? 'border-red-500/50' : ''
                  }`}
                  {...register('position', { required: 'Job title is required' })}
                />
                {errors.position && (
                  <p className="text-[10px] text-red-400 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {errors.position.message}
                  </p>
                )}
              </div>

              {/* Company & Location */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-dark-muted">Company Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Google LLC"
                    className={`w-full px-3 py-2 rounded-lg glass-input text-xs ${
                      errors.company ? 'border-red-500/50' : ''
                    }`}
                    {...register('company', { required: 'Company name is required' })}
                  />
                  {errors.company && (
                    <p className="text-[10px] text-red-400 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> {errors.company.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-dark-muted">Location</label>
                  <input
                    type="text"
                    placeholder="e.g. Mountain View, CA"
                    className="w-full px-3 py-2 rounded-lg glass-input text-xs"
                    {...register('location')}
                  />
                </div>
              </div>

              {/* Dates */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-dark-muted">Start Date</label>
                  <input
                    type="date"
                    className={`w-full px-3 py-2 rounded-lg glass-input text-xs ${
                      errors.startDate ? 'border-red-500/50' : ''
                    }`}
                    {...register('startDate', { required: 'Start date is required' })}
                  />
                  {errors.startDate && (
                    <p className="text-[10px] text-red-400 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> {errors.startDate.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-dark-muted">End Date</label>
                  <input
                    type="date"
                    disabled={isCurrent}
                    className={`w-full px-3 py-2 rounded-lg glass-input text-xs disabled:opacity-50 disabled:cursor-not-allowed ${
                      errors.endDate ? 'border-red-500/50' : ''
                    }`}
                    {...register('endDate', {
                      required: {
                        value: !isCurrent,
                        message: 'End date is required unless current role'
                      }
                    })}
                  />
                  {errors.endDate && (
                    <p className="text-[10px] text-red-400 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> {errors.endDate.message}
                    </p>
                  )}
                </div>
              </div>

              {/* Current Job Checkbox */}
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  className="w-4 h-4 rounded border-dark-border text-indigo-600 focus:ring-indigo-500 bg-dark-bg"
                  {...register('current')}
                />
                <span className="text-xs text-dark-muted">I currently work here</span>
              </label>

              {/* Technologies */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-dark-muted">Technologies Used</label>
                <input
                  type="text"
                  placeholder="e.g. React, Node.js, AWS (comma separated)"
                  className="w-full px-3 py-2 rounded-lg glass-input text-xs"
                  {...register('technologies')}
                />
              </div>

              {/* Responsibilities */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-dark-muted">Key Responsibilities (One per line)</label>
                <textarea
                  rows="3"
                  placeholder="Led a team of 4 to refactor the payment gateway.&#10;Maintained 99.9% uptime on customer microservices."
                  className="w-full px-3 py-2 rounded-lg glass-input text-xs leading-relaxed"
                  {...register('responsibilities')}
                />
              </div>

              {/* Achievements */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-dark-muted">Key Achievements (One per line)</label>
                <textarea
                  rows="2"
                  placeholder="Reduced latency by 45% using Redis caching.&#10;Awarded employee of the quarter Q2."
                  className="w-full px-3 py-2 rounded-lg glass-input text-xs leading-relaxed"
                  {...register('achievements')}
                />
              </div>

              {/* Submit Buttons */}
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="py-2 px-4 rounded-lg bg-dark-bg hover:bg-dark-border/40 text-dark-muted hover:text-white text-xs font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="py-2 px-5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors"
                >
                  {editingItem ? 'Save Changes' : 'Add Experience'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExperienceSection;

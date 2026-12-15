import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useProfile } from '../../context/ProfileContext';
import { formatMonthYear, formatInputDate } from '../../utils/dateFormatter';
import { Plus, Edit, Trash2, X, Folder, Calendar, Link as LinkIcon, AlertCircle } from 'lucide-react';

const ProjectSection = () => {
  const { profile, addProject, editProject, deleteProject } = useProfile();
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
        title: editingItem.title,
        description: editingItem.description,
        role: editingItem.role || '',
        startDate: editingItem.startDate ? formatInputDate(editingItem.startDate) : '',
        endDate: editingItem.endDate ? formatInputDate(editingItem.endDate) : '',
        current: editingItem.current || false,
        url: editingItem.url || '',
        contributions: editingItem.contributions || '',
        technologies: editingItem.technologies ? editingItem.technologies.join(', ') : '',
      });
    } else {
      reset({
        title: '',
        description: '',
        role: '',
        startDate: '',
        endDate: '',
        current: false,
        url: '',
        contributions: '',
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
    if (window.confirm('Are you sure you want to delete this project entry?')) {
      await deleteProject(id);
    }
  };

  const onSubmit = async (data) => {
    const technologies = data.technologies
      ? data.technologies.split(',').map((tech) => tech.trim()).filter((tech) => tech !== '')
      : [];

    const formattedData = {
      ...data,
      technologies,
    };

    let res;
    if (editingItem) {
      res = await editProject(editingItem._id, formattedData);
    } else {
      res = await addProject(formattedData);
    }

    if (res.success) {
      setModalOpen(false);
      setEditingItem(null);
    }
  };

  const projectsList = profile?.projects || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-dark-border/30">
        <div>
          <h3 className="text-lg font-bold text-white">Academic & Personal Projects</h3>
          <p className="text-xs text-dark-muted">Log your engineering or academic projects and github developments.</p>
        </div>
        <button
          onClick={handleOpenAddModal}
          className="py-2 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition-all duration-200 flex items-center gap-1.5 shadow-lg shadow-indigo-600/20"
        >
          <Plus className="w-4 h-4" />
          <span>Add Project</span>
        </button>
      </div>

      {/* Projects Cards List */}
      {projectsList.length === 0 ? (
        <div className="glass-panel rounded-xl p-8 border border-dark-border/20 text-center flex flex-col items-center justify-center space-y-3">
          <Folder className="w-12 h-12 text-dark-muted/40" />
          <div>
            <p className="text-sm font-semibold text-white">No projects added</p>
            <p className="text-xs text-dark-muted mt-1">Add details about your personal, academic, or professional projects.</p>
          </div>
          <button
            onClick={handleOpenAddModal}
            className="py-1.5 px-3 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border border-indigo-500/20 text-xs font-semibold"
          >
            Add Now
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {projectsList.map((project) => (
            <div
              key={project._id}
              className="glass-panel rounded-xl p-5 border border-dark-border/20 flex flex-col justify-between hover:border-indigo-500/20 transition-all duration-200 group"
            >
              <div>
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400 shrink-0">
                      <Folder className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white group-hover:text-indigo-400 transition-colors">
                        {project.title}
                      </h4>
                      {project.role && (
                        <p className="text-xs text-dark-muted font-medium mt-0.5">Role: {project.role}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => handleOpenEditModal(project)}
                      className="p-1.5 rounded-md hover:bg-indigo-500/10 text-dark-muted hover:text-white transition-colors"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(project._id)}
                      className="p-1.5 rounded-md hover:bg-red-500/10 text-dark-muted hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-dark-muted mt-3 mb-2">
                  {project.startDate && (
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                      {formatMonthYear(project.startDate)} - {project.current ? 'Present' : formatMonthYear(project.endDate)}
                    </span>
                  )}
                  {project.url && (
                    <a
                      href={project.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-indigo-400 hover:text-indigo-300 font-semibold"
                    >
                      <LinkIcon className="w-3 h-3" /> Project Link
                    </a>
                  )}
                </div>

                <p className="text-xs text-dark-muted leading-relaxed font-light mt-2 line-clamp-3">
                  {project.description}
                </p>

                {project.contributions && (
                  <div className="mt-3">
                    <span className="text-[10px] uppercase font-bold text-indigo-400/80 tracking-wider">Key Contributions</span>
                    <p className="text-xs text-dark-muted mt-0.5 leading-relaxed line-clamp-2">{project.contributions}</p>
                  </div>
                )}

                {project.technologies?.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-dark-border/20 flex flex-wrap gap-1">
                    {project.technologies.map((tech, i) => (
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
              {editingItem ? 'Edit Project Entry' : 'Add Project Entry'}
            </h3>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Project Title */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-dark-muted">Project Title</label>
                <input
                  type="text"
                  placeholder="e.g. E-Commerce Platform"
                  className={`w-full px-3 py-2 rounded-lg glass-input text-xs ${
                    errors.title ? 'border-red-500/50' : ''
                  }`}
                  {...register('title', { required: 'Project title is required' })}
                />
                {errors.title && (
                  <p className="text-[10px] text-red-400 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {errors.title.message}
                  </p>
                )}
              </div>

              {/* Role & URL */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-dark-muted">Your Role</label>
                  <input
                    type="text"
                    placeholder="e.g. Lead Developer"
                    className="w-full px-3 py-2 rounded-lg glass-input text-xs"
                    {...register('role')}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-dark-muted">Project / GitHub URL</label>
                  <input
                    type="url"
                    placeholder="https://github.com/..."
                    className="w-full px-3 py-2 rounded-lg glass-input text-xs"
                    {...register('url')}
                  />
                </div>
              </div>

              {/* Dates */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-dark-muted">Start Date</label>
                  <input
                    type="date"
                    className="w-full px-3 py-2 rounded-lg glass-input text-xs"
                    {...register('startDate')}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-dark-muted">End Date</label>
                  <input
                    type="date"
                    disabled={isCurrent}
                    className="w-full px-3 py-2 rounded-lg glass-input text-xs disabled:opacity-50 disabled:cursor-not-allowed"
                    {...register('endDate')}
                  />
                </div>
              </div>

              {/* Ongoing Checkbox */}
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  className="w-4 h-4 rounded border-dark-border text-indigo-600 focus:ring-indigo-500 bg-dark-bg"
                  {...register('current')}
                />
                <span className="text-xs text-dark-muted">Ongoing project</span>
              </label>

              {/* Technologies */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-dark-muted">Technologies Used</label>
                <input
                  type="text"
                  placeholder="e.g. React, MongoDB, Socket.io (comma separated)"
                  className="w-full px-3 py-2 rounded-lg glass-input text-xs"
                  {...register('technologies')}
                />
              </div>

              {/* Project Description */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-dark-muted">Project Description</label>
                <textarea
                  rows="3"
                  placeholder="Detailed description of what the project does and its core architecture..."
                  className={`w-full px-3 py-2 rounded-lg glass-input text-xs leading-relaxed ${
                    errors.description ? 'border-red-500/50' : ''
                  }`}
                  {...register('description', { required: 'Project description is required' })}
                />
                {errors.description && (
                  <p className="text-[10px] text-red-400 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {errors.description.message}
                  </p>
                )}
              </div>

              {/* Key Contributions */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-dark-muted">Key Contributions (Optional)</label>
                <textarea
                  rows="2"
                  placeholder="Implemented OAuth2.0 authentication flows and reduced database query sizes..."
                  className="w-full px-3 py-2 rounded-lg glass-input text-xs leading-relaxed"
                  {...register('contributions')}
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
                  {editingItem ? 'Save Changes' : 'Add Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectSection;

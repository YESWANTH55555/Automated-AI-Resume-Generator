import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useProfile } from '../../context/ProfileContext';
import { formatMonthYear, formatInputDate } from '../../utils/dateFormatter';
import { Plus, Edit, Trash2, X, GraduationCap, Calendar, BookOpen, Percent, AlertCircle } from 'lucide-react';

const EducationSection = () => {
  const { profile, addEducation, editEducation, deleteEducation } = useProfile();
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

  // Pre-fill form when editing an item
  useEffect(() => {
    if (editingItem) {
      reset({
        institution: editingItem.institution,
        degree: editingItem.degree,
        fieldOfStudy: editingItem.fieldOfStudy,
        startDate: formatInputDate(editingItem.startDate),
        endDate: editingItem.endDate ? formatInputDate(editingItem.endDate) : '',
        current: editingItem.current || false,
        gpa: editingItem.gpa,
        coursework: editingItem.coursework,
      });
    } else {
      reset({
        institution: '',
        degree: '',
        fieldOfStudy: '',
        startDate: '',
        endDate: '',
        current: false,
        gpa: '',
        coursework: '',
      });
    }
  }, [editingItem, reset, modalOpen]);

  // Adjust end date requirement based on current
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
    if (window.confirm('Are you sure you want to delete this education entry?')) {
      await deleteEducation(id);
    }
  };

  const onSubmit = async (data) => {
    let res;
    if (editingItem) {
      res = await editEducation(editingItem._id, data);
    } else {
      res = await addEducation(data);
    }

    if (res.success) {
      setModalOpen(false);
      setEditingItem(null);
    }
  };

  const educationList = profile?.education || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-dark-border/30">
        <div>
          <h3 className="text-lg font-bold text-white">Education History</h3>
          <p className="text-xs text-dark-muted">Manage your degrees, certifications, and academic accomplishments.</p>
        </div>
        <button
          onClick={handleOpenAddModal}
          className="py-2 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition-all duration-200 flex items-center gap-1.5 shadow-lg shadow-indigo-600/20"
        >
          <Plus className="w-4 h-4" />
          <span>Add Education</span>
        </button>
      </div>

      {/* Cards List */}
      {educationList.length === 0 ? (
        <div className="glass-panel rounded-xl p-8 border border-dark-border/20 text-center flex flex-col items-center justify-center space-y-3">
          <GraduationCap className="w-12 h-12 text-dark-muted/40" />
          <div>
            <p className="text-sm font-semibold text-white">No education added</p>
            <p className="text-xs text-dark-muted mt-1">Add your university, college, or academic credentials.</p>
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
          {educationList.map((edu) => (
            <div
              key={edu._id}
              className="glass-panel rounded-xl p-5 border border-dark-border/20 flex flex-col justify-between hover:border-indigo-500/20 transition-all duration-200 group"
            >
              <div>
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400 shrink-0">
                      <GraduationCap className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white group-hover:text-indigo-400 transition-colors">
                        {edu.degree} {edu.fieldOfStudy ? `in ${edu.fieldOfStudy}` : ''}
                      </h4>
                      <p className="text-xs text-dark-muted font-medium mt-0.5">{edu.institution}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => handleOpenEditModal(edu)}
                      className="p-1.5 rounded-md hover:bg-indigo-500/10 text-dark-muted hover:text-white transition-colors"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(edu._id)}
                      className="p-1.5 rounded-md hover:bg-red-500/10 text-dark-muted hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mt-4 p-3 rounded-lg bg-dark-bg/30 border border-dark-border/10 text-xs text-dark-muted">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                    <span>
                      {formatMonthYear(edu.startDate)} - {edu.current ? 'Present' : formatMonthYear(edu.endDate)}
                    </span>
                  </div>
                  {edu.gpa && (
                    <div className="flex items-center gap-1.5">
                      <Percent className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                      <span>GPA/Marks: {edu.gpa}</span>
                    </div>
                  )}
                </div>

                {edu.coursework && (
                  <div className="mt-3">
                    <span className="text-[10px] uppercase font-bold text-indigo-400/80 tracking-wider">Key Coursework</span>
                    <p className="text-xs text-dark-muted mt-1 leading-relaxed">{edu.coursework}</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Overlay */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-lg glass-panel rounded-2xl p-6 shadow-glass relative border border-dark-border/50 animate-pulse-subtle" style={{ animationIterationCount: 1, animationDuration: '0.2s' }}>
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-dark-border/30 text-dark-muted hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-white mb-6">
              {editingItem ? 'Edit Education Entry' : 'Add Education Entry'}
            </h3>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Institution */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-dark-muted">Institution / School</label>
                <input
                  type="text"
                  placeholder="e.g. Stanford University"
                  className={`w-full px-3 py-2 rounded-lg glass-input text-xs ${
                    errors.institution ? 'border-red-500/50' : ''
                  }`}
                  {...register('institution', { required: 'School/Institution is required' })}
                />
                {errors.institution && (
                  <p className="text-[10px] text-red-400 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {errors.institution.message}
                  </p>
                )}
              </div>

              {/* Degree & Field of Study */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-dark-muted">Degree</label>
                  <input
                    type="text"
                    placeholder="e.g. Bachelor of Science"
                    className={`w-full px-3 py-2 rounded-lg glass-input text-xs ${
                      errors.degree ? 'border-red-500/50' : ''
                    }`}
                    {...register('degree', { required: 'Degree is required' })}
                  />
                  {errors.degree && (
                    <p className="text-[10px] text-red-400 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> {errors.degree.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-dark-muted">Field of Study</label>
                  <input
                    type="text"
                    placeholder="e.g. Computer Science"
                    className="w-full px-3 py-2 rounded-lg glass-input text-xs"
                    {...register('fieldOfStudy')}
                  />
                </div>
              </div>

              {/* Start & End Dates */}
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
                        message: 'End date is required unless currently studying'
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

              {/* Checkboxes: Current & GPA */}
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    className="w-4 h-4 rounded border-dark-border text-indigo-600 focus:ring-indigo-500 bg-dark-bg"
                    {...register('current')}
                  />
                  <span className="text-xs text-dark-muted">I am currently studying here</span>
                </label>

                <div className="flex items-center gap-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-dark-muted">GPA / Grade</label>
                  <input
                    type="text"
                    placeholder="e.g. 3.8/4.0 or 85%"
                    className="w-28 px-3 py-1 rounded-lg glass-input text-xs"
                    {...register('gpa')}
                  />
                </div>
              </div>

              {/* Coursework */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-dark-muted">Relevant Coursework</label>
                <textarea
                  rows="3"
                  placeholder="e.g. Data Structures, Algorithms, Systems Programming, Database Systems"
                  className="w-full px-3 py-2 rounded-lg glass-input text-xs leading-relaxed"
                  {...register('coursework')}
                />
              </div>

              {/* Submit Buttons */}
              <div className="flex justify-end gap-3 pt-4">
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
                  {editingItem ? 'Save Changes' : 'Add Credential'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default EducationSection;

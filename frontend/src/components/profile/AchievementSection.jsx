import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useProfile } from '../../context/ProfileContext';
import { formatMonthYear, formatInputDate } from '../../utils/dateFormatter';
import { Plus, Edit, Trash2, X, Award, Calendar, AlertCircle } from 'lucide-react';

const AchievementSection = () => {
  const { profile, addAchievement, editAchievement, deleteAchievement } = useProfile();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm();

  // Pre-fill form when editing
  useEffect(() => {
    if (editingItem) {
      reset({
        title: editingItem.title,
        description: editingItem.description || '',
        date: editingItem.date ? formatInputDate(editingItem.date) : '',
      });
    } else {
      reset({
        title: '',
        description: '',
        date: '',
      });
    }
  }, [editingItem, reset, modalOpen]);

  const handleOpenAddModal = () => {
    setEditingItem(null);
    setModalOpen(true);
  };

  const handleOpenEditModal = (item) => {
    setEditingItem(item);
    setModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this achievement?')) {
      await deleteAchievement(id);
    }
  };

  const onSubmit = async (data) => {
    let res;
    if (editingItem) {
      res = await editAchievement(editingItem._id, data);
    } else {
      res = await addAchievement(data);
    }

    if (res.success) {
      setModalOpen(false);
      setEditingItem(null);
    }
  };

  const achievementsList = profile?.achievements || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-dark-border/30">
        <div>
          <h3 className="text-lg font-bold text-white">Achievements & Honors</h3>
          <p className="text-xs text-dark-muted">Log your awards, publications, honors, and competition achievements.</p>
        </div>
        <button
          onClick={handleOpenAddModal}
          className="py-2 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition-all duration-200 flex items-center gap-1.5 shadow-lg shadow-indigo-600/20"
        >
          <Plus className="w-4 h-4" />
          <span>Add Achievement</span>
        </button>
      </div>

      {/* Cards List */}
      {achievementsList.length === 0 ? (
        <div className="glass-panel rounded-xl p-8 border border-dark-border/20 text-center flex flex-col items-center justify-center space-y-3">
          <Award className="w-12 h-12 text-dark-muted/40" />
          <div>
            <p className="text-sm font-semibold text-white">No achievements added</p>
            <p className="text-xs text-dark-muted mt-1">Add competitive programming accomplishments, college awards, or hackathon wins.</p>
          </div>
          <button
            onClick={handleOpenAddModal}
            className="py-1.5 px-3 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border border-indigo-500/20 text-xs font-semibold"
          >
            Add Now
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {achievementsList.map((ach) => (
            <div
              key={ach._id}
              className="glass-panel rounded-xl p-5 border border-dark-border/20 flex items-start justify-between hover:border-indigo-500/20 transition-all duration-200 group"
            >
              <div className="flex items-start gap-4">
                <div className="p-2.5 rounded-xl bg-teal-500/10 text-teal-400 shrink-0">
                  <Award className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-white group-hover:text-indigo-400 transition-colors">
                    {ach.title}
                  </h4>
                  {ach.date && (
                    <span className="flex items-center gap-1 text-[11px] text-dark-muted font-medium">
                      <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                      Achieved: {formatMonthYear(ach.date)}
                    </span>
                  )}
                  {ach.description && (
                    <p className="text-xs text-dark-muted leading-relaxed font-light mt-1 pt-1">
                      {ach.description}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => handleOpenEditModal(ach)}
                  className="p-1.5 rounded-md hover:bg-indigo-500/10 text-dark-muted hover:text-white transition-colors"
                >
                  <Edit className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleDelete(ach._id)}
                  className="p-1.5 rounded-md hover:bg-red-500/10 text-dark-muted hover:text-red-400 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Form */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-lg glass-panel rounded-2xl p-6 shadow-glass relative border border-dark-border/50">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-dark-border/30 text-dark-muted hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-white mb-5">
              {editingItem ? 'Edit Achievement' : 'Add Achievement'}
            </h3>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Title */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-dark-muted">Achievement Title</label>
                <input
                  type="text"
                  placeholder="e.g. 1st Place at Smart India Hackathon 2026"
                  className={`w-full px-3 py-2 rounded-lg glass-input text-xs ${
                    errors.title ? 'border-red-500/50' : ''
                  }`}
                  {...register('title', { required: 'Achievement title is required' })}
                />
                {errors.title && (
                  <p className="text-[10px] text-red-400 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {errors.title.message}
                  </p>
                )}
              </div>

              {/* Date */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-dark-muted">Date Achieved</label>
                <input
                  type="date"
                  className="w-full px-3 py-2 rounded-lg glass-input text-xs"
                  {...register('date')}
                />
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-dark-muted">Description</label>
                <textarea
                  rows="3"
                  placeholder="Describe your achievement, the competition format, or any quantitative results (e.g. out of 500 teams)..."
                  className="w-full px-3 py-2 rounded-lg glass-input text-xs leading-relaxed"
                  {...register('description')}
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
                  {editingItem ? 'Save Changes' : 'Add Achievement'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AchievementSection;

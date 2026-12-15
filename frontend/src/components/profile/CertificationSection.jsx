import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useProfile } from '../../context/ProfileContext';
import { formatMonthYear, formatInputDate } from '../../utils/dateFormatter';
import { Plus, Edit, Trash2, X, Award, Calendar, Link as LinkIcon, AlertCircle } from 'lucide-react';

const CertificationSection = () => {
  const { profile, addCertification, editCertification, deleteCertification } = useProfile();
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
        issuer: editingItem.issuer,
        issueDate: formatInputDate(editingItem.issueDate),
        credentialId: editingItem.credentialId || '',
        url: editingItem.url || '',
      });
    } else {
      reset({
        title: '',
        issuer: '',
        issueDate: '',
        credentialId: '',
        url: '',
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
    if (window.confirm('Are you sure you want to delete this certification?')) {
      await deleteCertification(id);
    }
  };

  const onSubmit = async (data) => {
    let res;
    if (editingItem) {
      res = await editCertification(editingItem._id, data);
    } else {
      res = await addCertification(data);
    }

    if (res.success) {
      setModalOpen(false);
      setEditingItem(null);
    }
  };

  const certificationsList = profile?.certifications || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-dark-border/30">
        <div>
          <h3 className="text-lg font-bold text-white">Certifications</h3>
          <p className="text-xs text-dark-muted">List your professional certifications, badges, and credentials.</p>
        </div>
        <button
          onClick={handleOpenAddModal}
          className="py-2 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition-all duration-200 flex items-center gap-1.5 shadow-lg shadow-indigo-600/20"
        >
          <Plus className="w-4 h-4" />
          <span>Add Certification</span>
        </button>
      </div>

      {/* Cards List */}
      {certificationsList.length === 0 ? (
        <div className="glass-panel rounded-xl p-8 border border-dark-border/20 text-center flex flex-col items-center justify-center space-y-3">
          <Award className="w-12 h-12 text-dark-muted/40" />
          <div>
            <p className="text-sm font-semibold text-white">No certifications added</p>
            <p className="text-xs text-dark-muted mt-1">Add credentials like AWS, Scrum, Google Cloud, or online certificates.</p>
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
          {certificationsList.map((cert) => (
            <div
              key={cert._id}
              className="glass-panel rounded-xl p-5 border border-dark-border/20 flex flex-col justify-between hover:border-indigo-500/20 transition-all duration-200 group"
            >
              <div>
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400 shrink-0">
                      <Award className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white group-hover:text-indigo-400 transition-colors">
                        {cert.title}
                      </h4>
                      <p className="text-xs text-dark-muted font-medium mt-0.5">{cert.issuer}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => handleOpenEditModal(cert)}
                      className="p-1.5 rounded-md hover:bg-indigo-500/10 text-dark-muted hover:text-white transition-colors"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(cert._id)}
                      className="p-1.5 rounded-md hover:bg-red-500/10 text-dark-muted hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-dark-muted mt-3">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                    Issued: {formatMonthYear(cert.issueDate)}
                  </span>
                  {cert.credentialId && (
                    <span className="font-mono text-[10px] text-dark-muted/80">ID: {cert.credentialId}</span>
                  )}
                </div>

                {cert.url && (
                  <div className="mt-3">
                    <a
                      href={cert.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300 font-semibold"
                    >
                      <LinkIcon className="w-3 h-3" /> Verify Credential
                    </a>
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
          <div className="w-full max-w-lg glass-panel rounded-2xl p-6 shadow-glass relative border border-dark-border/50">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-dark-border/30 text-dark-muted hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-white mb-5">
              {editingItem ? 'Edit Certification' : 'Add Certification'}
            </h3>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Certificate Title */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-dark-muted">Certification Title</label>
                <input
                  type="text"
                  placeholder="e.g. AWS Certified Solutions Architect"
                  className={`w-full px-3 py-2 rounded-lg glass-input text-xs ${
                    errors.title ? 'border-red-500/50' : ''
                  }`}
                  {...register('title', { required: 'Certification title is required' })}
                />
                {errors.title && (
                  <p className="text-[10px] text-red-400 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {errors.title.message}
                  </p>
                )}
              </div>

              {/* Issuer */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-dark-muted">Issuing Organization</label>
                <input
                  type="text"
                  placeholder="e.g. Amazon Web Services (AWS)"
                  className={`w-full px-3 py-2 rounded-lg glass-input text-xs ${
                    errors.issuer ? 'border-red-500/50' : ''
                  }`}
                  {...register('issuer', { required: 'Issuer is required' })}
                />
                {errors.issuer && (
                  <p className="text-[10px] text-red-400 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {errors.issuer.message}
                  </p>
                )}
              </div>

              {/* Issue Date */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-dark-muted">Issue Date</label>
                <input
                  type="date"
                  className={`w-full px-3 py-2 rounded-lg glass-input text-xs ${
                    errors.issueDate ? 'border-red-500/50' : ''
                  }`}
                  {...register('issueDate', { required: 'Issue date is required' })}
                />
                {errors.issueDate && (
                  <p className="text-[10px] text-red-400 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {errors.issueDate.message}
                  </p>
                )}
              </div>

              {/* Credential ID & URL */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-dark-muted">Credential ID</label>
                  <input
                    type="text"
                    placeholder="e.g. AWS-12345"
                    className="w-full px-3 py-2 rounded-lg glass-input text-xs"
                    {...register('credentialId')}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-dark-muted">Verification URL</label>
                  <input
                    type="url"
                    placeholder="https://aws.amazon.com/..."
                    className="w-full px-3 py-2 rounded-lg glass-input text-xs"
                    {...register('url')}
                  />
                </div>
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
                  {editingItem ? 'Save Changes' : 'Add Certification'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CertificationSection;

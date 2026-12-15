import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import {
  FileText,
  Trash2,
  FileEdit,
  Download,
  AlertTriangle,
  Sparkles,
  Layers,
  Calendar,
  ExternalLink
} from 'lucide-react';

const ResumeHistory = () => {
  const navigate = useNavigate();
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(null);

  useEffect(() => {
    fetchResumes();
  }, []);

  const fetchResumes = async () => {
    try {
      setLoading(true);
      const res = await api.get('/resumes');
      if (res.data.success) {
        setResumes(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching resume history:', err);
      setError('Failed to load resume history.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this resume version? This action cannot be undone.')) return;

    try {
      const res = await api.delete(`/resumes/${id}`);
      if (res.data.success) {
        setResumes(resumes.filter(r => r._id !== id));
      }
    } catch (err) {
      console.error('Error deleting resume:', err);
      setError('Failed to delete resume.');
    }
  };

  const handleDownloadDocx = async (id, title, e) => {
    e.stopPropagation();
    setActionLoading(id);
    try {
      // Fetch with authorization headers and get blob
      const response = await api.get(`/resumes/${id}/export/docx`, {
        responseType: 'blob'
      });
      
      const blob = new Blob([response.data], {
        type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      });
      
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${title.replace(/\s+/g, '_')}.docx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Error downloading docx:', err);
      setError('Failed to download Word document.');
    } finally {
      setActionLoading(null);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getTemplateFriendlyName = (id) => {
    const names = {
      classic: 'Classic ATS',
      modern: 'Modern Executive',
      minimal: 'Minimalist Elegant',
      'two-column': 'Professional Split'
    };
    return names[id] || id;
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-white tracking-tight">Resume Workspace History</h2>
        <p className="text-xs text-dark-muted mt-1">Review, refine, or download previously compiled resume configurations and tailored job matches.</p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-semibold flex items-center gap-2">
          <AlertTriangle className="w-4 h-4" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="flex flex-col items-center justify-center min-h-[300px] space-y-4">
          <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-dark-muted text-xs font-semibold">Retrieving workspace history...</p>
        </div>
      ) : resumes.length === 0 ? (
        <div className="glass-panel rounded-2xl p-16 text-center text-dark-muted border border-dark-border/30 flex flex-col items-center justify-center space-y-4 max-w-xl mx-auto">
          <FileText className="w-12 h-12 text-dark-muted/30" />
          <div>
            <h3 className="text-base font-bold text-white">No Resumes Generated</h3>
            <p className="text-xs text-dark-muted mt-1 max-w-sm">
              You haven't created any resumes yet. Start by optimizing your master profile, uploading a job description, and choosing a template.
            </p>
          </div>
          <button
            onClick={() => navigate('/resume/templates')}
            className="py-2.5 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition-colors shadow-lg shadow-indigo-600/15"
          >
            Create Your First Resume
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {resumes.map((resume) => {
            const hasMatch = resume.matchScore > 0;
            const isWorking = actionLoading === resume._id;
            return (
              <div
                key={resume._id}
                onClick={() => navigate(`/resume/editor/${resume._id}`)}
                className="glass-panel rounded-2xl p-5 border border-dark-border/30 hover:border-indigo-500/20 hover:-translate-y-0.5 transition-all duration-300 cursor-pointer flex flex-col justify-between group"
              >
                <div className="space-y-4">
                  {/* Icon and metadata */}
                  <div className="flex justify-between items-start">
                    <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5" />
                    </div>

                    <div className="flex items-center gap-2">
                      {hasMatch && (
                        <span className="text-[9px] font-extrabold px-2 py-0.5 rounded-full bg-teal-500/10 text-teal-400 border border-teal-500/20">
                          {resume.matchScore}% Match
                        </span>
                      )}
                      <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-dark-bg/60 border border-dark-border/30 text-dark-muted flex items-center gap-1">
                        <Layers className="w-2.5 h-2.5" />
                        v{resume.versions?.length || 1}
                      </span>
                    </div>
                  </div>

                  {/* Title & Info */}
                  <div>
                    <h3 className="text-sm font-bold text-white group-hover:text-indigo-400 transition-colors truncate">
                      {resume.title}
                    </h3>
                    <p className="text-[10px] text-dark-muted mt-1 font-semibold uppercase tracking-wider">
                      Template: {getTemplateFriendlyName(resume.templateId)}
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-dark-border/20 mt-4 flex items-center justify-between">
                  {/* Date updated */}
                  <div className="text-[9px] text-dark-muted flex items-center gap-1 font-medium">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{formatDate(resume.updatedAt)}</span>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={(e) => handleDownloadDocx(resume._id, resume.title, e)}
                      disabled={isWorking}
                      className="p-2 rounded-lg bg-dark-bg/80 border border-dark-border/30 hover:border-dark-border hover:bg-dark-card text-dark-muted hover:text-white transition-colors"
                      title="Download editable Word Document (.docx)"
                    >
                      {isWorking ? (
                        <div className="w-3.5 h-3.5 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin"></div>
                      ) : (
                        <Download className="w-3.5 h-3.5" />
                      )}
                    </button>

                    <button
                      onClick={() => navigate(`/resume/editor/${resume._id}`)}
                      className="p-2 rounded-lg bg-indigo-600/10 border border-indigo-500/20 hover:border-indigo-500/40 text-indigo-400 hover:text-indigo-300 transition-colors"
                      title="Edit Resume & PDF Export"
                    >
                      <FileEdit className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={(e) => handleDelete(resume._id, e)}
                      className="p-2 rounded-lg bg-red-500/5 border border-red-500/10 hover:border-red-500/30 hover:bg-red-500/15 text-dark-muted hover:text-red-400 transition-colors"
                      title="Delete Resume"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ResumeHistory;

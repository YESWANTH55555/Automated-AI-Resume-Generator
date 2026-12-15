import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../services/api';
import {
  FileText,
  Layout,
  Layers,
  Sparkles,
  ArrowRight,
  X,
  CheckCircle,
  Briefcase
} from 'lucide-react';

const templates = [
  {
    id: 'classic',
    name: 'Classic ATS',
    description: 'Traditional single-column layout optimized for Applicant Tracking Systems. Perfect for corporate, engineering, and finance roles.',
    features: ['Single Column', 'High ATS compliance', 'Serif typography', 'Print-friendly margins'],
    color: 'from-gray-700 to-gray-900',
    shadow: 'shadow-gray-500/10'
  },
  {
    id: 'modern',
    name: 'Modern Executive',
    description: 'Stylish header with a dark indigo background block and split columns for skills. Ideal for tech, creative, and executive roles.',
    features: ['Split Column', 'Indigo headers', 'Visual progress bars', 'Compact sidebar layout'],
    color: 'from-indigo-600 to-indigo-900',
    shadow: 'shadow-indigo-500/15'
  },
  {
    id: 'minimal',
    name: 'Minimalist Elegant',
    description: 'Ultra-clean layout with refined sans-serif typography and elegant borders. Emphasizes clarity and modern minimalist design.',
    features: ['Single Column', 'Light spacing', 'Sans-serif fonts', 'Highly legible structure'],
    color: 'from-zinc-500 to-zinc-700',
    shadow: 'shadow-zinc-500/10'
  },
  {
    id: 'two-column',
    name: 'Professional Split',
    description: 'Sleek double-column layout where capabilities are listed on the narrow left pane and work history occupies the main right pane.',
    features: ['Double Column', 'Left narrow pane', 'Highly visual', 'Great density of information'],
    color: 'from-teal-600 to-teal-800',
    shadow: 'shadow-teal-500/15'
  }
];

const ResumeTemplates = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const targetJobId = location.state?.jobId || null;

  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [resumeTitle, setResumeTitle] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSelectTemplate = (template) => {
    setSelectedTemplate(template);
    // Auto-fill a clean default title
    const suffix = targetJobId ? ' (Tailored)' : '';
    setResumeTitle(`My Professional ${template.name}${suffix}`);
    setModalOpen(true);
  };

  const handleCreateResume = async (e) => {
    e.preventDefault();
    if (!resumeTitle.trim()) return;

    setLoading(true);
    setError('');

    try {
      const res = await api.post('/resumes/generate', {
        title: resumeTitle,
        templateId: selectedTemplate.id,
        jobId: targetJobId
      });

      if (res.data.success) {
        setModalOpen(false);
        // Navigate to the editor for the newly created resume
        navigate(`/resume/editor/${res.data.data._id}`);
      }
    } catch (err) {
      console.error('Error creating resume:', err);
      setError(err.response?.data?.message || 'Failed to generate resume. Verify your Profile is complete.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto relative">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Select Resume Template</h2>
          <p className="text-xs text-dark-muted mt-1">Choose a layout to format your resume details. Your selection can be changed later inside the editor.</p>
        </div>

        {targetJobId && (
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-indigo-500/10 border border-indigo-500/25 text-indigo-300 text-xs font-semibold">
            <Briefcase className="w-3.5 h-3.5" />
            <span>Job-Specific Tailoring Active</span>
          </div>
        )}
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-semibold">
          {error}
        </div>
      )}

      {/* Grid of Templates */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {templates.map((template) => {
          return (
            <div
              key={template.id}
              onClick={() => handleSelectTemplate(template)}
              className="glass-panel rounded-2xl p-6 border border-dark-border/30 hover:border-indigo-500/30 hover:-translate-y-1 transition-all duration-300 cursor-pointer flex flex-col justify-between group"
            >
              <div className="space-y-4">
                {/* Visual Thumbnail Block */}
                <div className={`h-40 rounded-xl bg-gradient-to-br ${template.color} shadow-lg ${template.shadow} flex items-center justify-center relative overflow-hidden group-hover:scale-[1.01] transition-transform`}>
                  <div className="absolute inset-0 bg-black/10"></div>
                  {/* Subtle page lines representation */}
                  <div className="w-3/4 h-3/4 bg-white/10 backdrop-blur-[2px] rounded-lg border border-white/15 p-3 flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="w-1/2 h-2.5 bg-white/30 rounded"></div>
                      <div className="w-1/3 h-1.5 bg-white/20 rounded"></div>
                    </div>
                    {template.id === 'two-column' ? (
                      <div className="grid grid-cols-3 gap-2 flex-1 mt-4">
                        <div className="col-span-1 space-y-1.5">
                          <div className="w-full h-1 bg-white/20 rounded"></div>
                          <div className="w-full h-1 bg-white/20 rounded"></div>
                        </div>
                        <div className="col-span-2 space-y-1.5">
                          <div className="w-full h-1 bg-white/25 rounded"></div>
                          <div className="w-full h-1 bg-white/25 rounded"></div>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-1.5 flex-1 mt-4">
                        <div className="w-full h-1 bg-white/20 rounded"></div>
                        <div className="w-3/4 h-1 bg-white/20 rounded"></div>
                        <div className="w-5/6 h-1 bg-white/20 rounded"></div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Details */}
                <div>
                  <h3 className="text-base font-bold text-white group-hover:text-indigo-400 transition-colors flex items-center gap-1.5">
                    {template.name}
                    <Sparkles className="w-3.5 h-3.5 text-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </h3>
                  <p className="text-xs text-dark-muted mt-2 leading-relaxed">
                    {template.description}
                  </p>
                </div>

                {/* Bullet Features */}
                <div className="flex flex-wrap gap-2 pt-1">
                  {template.features.map((feature, idx) => (
                    <span key={idx} className="px-2 py-0.5 rounded bg-dark-bg/60 border border-dark-border/20 text-[9px] font-semibold text-dark-muted">
                      {feature}
                    </span>
                  ))}
                </div>
              </div>

              {/* Action trigger */}
              <div className="flex items-center text-xs font-semibold text-indigo-400 mt-6 group-hover:text-indigo-300 gap-1">
                <span>Select & Launch</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Name Input Dialog Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="glass-panel rounded-2xl max-w-md w-full border border-dark-border/50 shadow-glass overflow-hidden">
            {/* Title bar */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-dark-border/30">
              <h3 className="text-sm font-bold text-white">Name Your Resume</h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg hover:bg-dark-border/20 text-dark-muted hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Content Form */}
            <form onSubmit={handleCreateResume} className="p-6 space-y-4">
              <div>
                <label className="block text-[10px] uppercase font-bold text-dark-muted mb-1.5">Resume Title</label>
                <input
                  type="text"
                  placeholder="e.g. Software Engineer - Google Match"
                  value={resumeTitle}
                  onChange={(e) => setResumeTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl glass-input focus:ring-1 focus:ring-indigo-500 font-semibold"
                  required
                  autoFocus
                />
                <p className="text-[10px] text-dark-muted mt-1.5">This name helps you identify different versions in your resume history.</p>
              </div>

              <div className="flex items-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl border border-dark-border/60 hover:bg-dark-card/30 text-dark-muted hover:text-white text-xs font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors shadow-lg shadow-indigo-600/10 flex items-center justify-center gap-1.5"
                >
                  {loading ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Generating...
                    </>
                  ) : (
                    <>
                      Generate
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResumeTemplates;

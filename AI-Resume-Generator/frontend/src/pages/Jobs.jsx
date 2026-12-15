import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import {
  Upload,
  FileText,
  Briefcase,
  Trash2,
  CheckCircle,
  AlertTriangle,
  Play,
  ArrowRight,
  ChevronRight,
  TrendingUp,
  Award,
  BookOpen,
  Settings,
  Sparkles,
  Info
} from 'lucide-react';

const Jobs = () => {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [matchLoading, setMatchLoading] = useState(false);
  
  // Form State
  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('');
  const [rawText, setRawText] = useState('');
  const [file, setFile] = useState(null);
  const [uploadMode, setUploadMode] = useState('paste'); // 'paste' or 'upload'

  // Selected Job Details Pane
  const [selectedJob, setSelectedJob] = useState(null);
  const [matchResult, setMatchResult] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const res = await api.get('/jobs');
      if (res.data.success) {
        setJobs(res.data.data);
        if (res.data.data.length > 0) {
          selectJob(res.data.data[0]);
        }
      }
    } catch (err) {
      console.error('Error fetching jobs:', err);
      setError('Failed to load job descriptions.');
    } finally {
      setLoading(false);
    }
  };

  const selectJob = async (job) => {
    setSelectedJob(job);
    setMatchResult(job.matchResult && job.matchResult.atsScore > 0 ? job.matchResult : null);
  };

  const handleFileChange = (e) => {
    if (e.target.files.length > 0) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitLoading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('company', company);

      if (uploadMode === 'upload') {
        if (!file) {
          setError('Please select a file to upload.');
          setSubmitLoading(false);
          return;
        }
        formData.append('file', file);
      } else {
        if (!rawText.trim()) {
          setError('Please paste job description text.');
          setSubmitLoading(false);
          return;
        }
        formData.append('rawText', rawText);
      }

      const res = await api.post('/jobs', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (res.data.success) {
        // Reset form
        setTitle('');
        setCompany('');
        setRawText('');
        setFile(null);
        
        // Refresh job list and select the new job
        const updatedJobs = [res.data.data, ...jobs];
        setJobs(updatedJobs);
        selectJob(res.data.data);
      }
    } catch (err) {
      console.error('Error uploading job description:', err);
      setError(err.response?.data?.message || 'Failed to submit job description.');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleDeleteJob = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you delete this job description?')) return;

    try {
      const res = await api.delete(`/jobs/${id}`);
      if (res.data.success) {
        const filtered = jobs.filter(j => j._id !== id);
        setJobs(filtered);
        if (selectedJob?._id === id) {
          setSelectedJob(filtered.length > 0 ? filtered[0] : null);
          setMatchResult(filtered.length > 0 && filtered[0].matchResult?.atsScore > 0 ? filtered[0].matchResult : null);
        }
      }
    } catch (err) {
      console.error('Error deleting job:', err);
      setError('Failed to delete job description.');
    }
  };

  const handleRunMatch = async () => {
    if (!selectedJob) return;
    setMatchLoading(true);
    setError('');

    try {
      const res = await api.post(`/jobs/${selectedJob._id}/match`);
      if (res.data.success) {
        setMatchResult(res.data.data);
        // update job item in state
        setJobs(jobs.map(j => j._id === selectedJob._id ? { ...j, matchResult: res.data.data } : j));
      }
    } catch (err) {
      console.error('Error running match:', err);
      setError(err.response?.data?.message || 'Failed to calculate profile match. Ensure your Profile is not empty.');
    } finally {
      setMatchLoading(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-teal-400 border-teal-500/30 bg-teal-500/10';
    if (score >= 50) return 'text-yellow-400 border-yellow-500/30 bg-yellow-500/10';
    return 'text-red-400 border-red-500/30 bg-red-500/10';
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-white tracking-tight">Jobs & ATS Matcher</h2>
        <p className="text-xs text-dark-muted mt-1">Upload job requirements to parse technical keywords, check credentials gap, and optimize matching resumes.</p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-semibold flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left Side: Add Job Form & List */}
        <div className="lg:col-span-1 space-y-6">
          {/* Add Job Form */}
          <div className="glass-panel rounded-2xl p-5 border border-dark-border/30 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
              <PlusIcon className="w-4 h-4 text-indigo-400" />
              Analyze New Job
            </h3>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="block text-[10px] uppercase font-bold text-dark-muted mb-1">Job Title</label>
                <input
                  type="text"
                  placeholder="e.g. Software Engineer"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg glass-input focus:ring-1 focus:ring-indigo-500"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-dark-muted mb-1">Company (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Google"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg glass-input focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              {/* Upload Mode Selector */}
              <div className="flex bg-dark-bg/60 p-1 rounded-lg border border-dark-border/20">
                <button
                  type="button"
                  onClick={() => setUploadMode('paste')}
                  className={`flex-1 py-1 text-[10px] font-bold rounded-md transition-colors ${
                    uploadMode === 'paste' ? 'bg-indigo-600 text-white' : 'text-dark-muted hover:text-white'
                  }`}
                >
                  Paste JD
                </button>
                <button
                  type="button"
                  onClick={() => setUploadMode('upload')}
                  className={`flex-1 py-1 text-[10px] font-bold rounded-md transition-colors ${
                    uploadMode === 'upload' ? 'bg-indigo-600 text-white' : 'text-dark-muted hover:text-white'
                  }`}
                >
                  Upload PDF/Word
                </button>
              </div>

              {uploadMode === 'paste' ? (
                <div>
                  <label className="block text-[10px] uppercase font-bold text-dark-muted mb-1">Job Description Text</label>
                  <textarea
                    rows={6}
                    placeholder="Paste the full job requirements, skills, and details here..."
                    value={rawText}
                    onChange={(e) => setRawText(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg glass-input focus:ring-1 focus:ring-indigo-500 font-sans"
                  />
                </div>
              ) : (
                <div className="border border-dashed border-dark-border/60 rounded-xl p-4 text-center cursor-pointer hover:bg-dark-card/20 transition-all relative">
                  <input
                    type="file"
                    accept=".pdf,.docx,.txt"
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <div className="space-y-2">
                    <div className="w-8 h-8 rounded-full bg-indigo-500/10 text-indigo-400 flex items-center justify-center mx-auto">
                      <Upload className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-[11px] font-bold text-white">
                        {file ? file.name : 'Choose File'}
                      </p>
                      <p className="text-[9px] text-dark-muted mt-0.5">Supports PDF, DOCX, TXT (Max 5MB)</p>
                    </div>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={submitLoading}
                className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition-colors shadow-lg shadow-indigo-600/10 flex items-center justify-center gap-1.5"
              >
                {submitLoading ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Parsing requirements...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    Analyze Requirements
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Job List */}
          <div className="glass-panel rounded-2xl p-5 border border-dark-border/30 space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-white">Analyzed Positions ({jobs.length})</h3>
            
            {loading ? (
              <div className="py-8 text-center text-xs text-dark-muted">
                <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                Loading positions...
              </div>
            ) : jobs.length === 0 ? (
              <p className="py-8 text-center text-[11px] text-dark-muted font-medium">No job descriptions added yet.</p>
            ) : (
              <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                {jobs.map((job) => {
                  const isSelected = selectedJob?._id === job._id;
                  const hasMatch = job.matchResult?.atsScore > 0;
                  return (
                    <div
                      key={job._id}
                      onClick={() => selectJob(job)}
                      className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between group ${
                        isSelected
                          ? 'bg-indigo-600/10 border-indigo-500 text-white'
                          : 'bg-dark-bg/40 border-dark-border/30 text-dark-muted hover:text-white hover:border-dark-border/80'
                      }`}
                    >
                      <div className="min-w-0 flex items-center gap-2.5">
                        <Briefcase className={`w-4 h-4 shrink-0 ${isSelected ? 'text-indigo-400' : 'text-dark-muted'}`} />
                        <div className="truncate">
                          <p className="text-[11px] font-bold text-white truncate leading-tight">{job.title}</p>
                          <p className="text-[9px] text-dark-muted truncate mt-0.5">{job.company || 'Direct Entry'}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        {hasMatch && (
                          <span className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded ${
                            job.matchResult.atsScore >= 80 ? 'bg-teal-500/10 text-teal-400 border border-teal-500/20' : 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20'
                          }`}>
                            {job.matchResult.atsScore}%
                          </span>
                        )}
                        <button
                          onClick={(e) => handleDeleteJob(job._id, e)}
                          className="opacity-0 group-hover:opacity-100 p-1.5 rounded-md hover:bg-red-500/15 hover:text-red-400 text-dark-muted transition-all"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Selected Job Requirements & Match Analysis */}
        <div className="lg:col-span-2 space-y-6">
          {selectedJob ? (
            <div className="glass-panel rounded-2xl p-6 md:p-8 border border-dark-border/30 space-y-6">
              {/* Header Info */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-dark-border/20 pb-5">
                <div>
                  <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-widest bg-indigo-500/10 px-2 py-0.5 rounded-full">Target Role</span>
                  <h3 className="text-xl font-bold text-white mt-1.5 leading-tight">{selectedJob.title}</h3>
                  <p className="text-xs text-dark-muted mt-0.5 font-medium">{selectedJob.company || 'Not Specified'}</p>
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    onClick={handleRunMatch}
                    disabled={matchLoading}
                    className="px-4 py-2 rounded-xl bg-dark-bg hover:bg-dark-card border border-dark-border/60 hover:border-dark-border text-white text-xs font-semibold transition-all flex items-center gap-1.5"
                  >
                    {matchLoading ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin"></div>
                        Calculating...
                      </>
                    ) : (
                      <>
                        <TrendingUp className="w-3.5 h-3.5 text-indigo-400" />
                        Compute ATS Match
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => navigate('/resume/templates', { state: { jobId: selectedJob._id } })}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white text-xs font-semibold transition-all shadow-md shadow-indigo-600/15 flex items-center gap-1 group"
                  >
                    Tailor Resume
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </button>
                </div>
              </div>

              {/* Match Result Overlay if run */}
              {matchResult && (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-5 bg-dark-bg/60 p-5 rounded-2xl border border-dark-border/20">
                  {/* Circle Score */}
                  <div className="md:col-span-1 flex flex-col items-center justify-center text-center">
                    <span className="text-[10px] font-bold text-dark-muted uppercase tracking-wider mb-2">ATS Compatibility</span>
                    <div className={`w-20 h-20 rounded-full border-4 flex flex-col items-center justify-center font-extrabold text-2xl ${getScoreColor(matchResult.atsScore)}`}>
                      {matchResult.atsScore}%
                    </div>
                  </div>

                  {/* Details */}
                  <div className="md:col-span-3 space-y-3.5">
                    <div>
                      <h4 className="text-[10px] uppercase font-bold text-dark-muted mb-1">Keywords Summary</h4>
                      <p className="text-xs text-white leading-relaxed">
                        Your profile matches <span className="font-bold text-teal-400">{matchResult.matchingSkills?.length || 0}</span> keywords from the job requirements. We identified <span className="font-bold text-yellow-400">{matchResult.missingSkills?.length || 0}</span> gaps to improve.
                      </p>
                    </div>

                    {/* Recommendations */}
                    {matchResult.recommendations?.length > 0 && (
                      <div className="space-y-1.5">
                        <h4 className="text-[10px] uppercase font-bold text-dark-muted flex items-center gap-1">
                          <Info className="w-3 h-3 text-indigo-400" />
                          ATS Optimizations
                        </h4>
                        <ul className="text-[11px] text-dark-text/95 space-y-1.5 pl-3 list-disc">
                          {matchResult.recommendations.map((rec, rIdx) => (
                            <li key={rIdx}>{rec}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Grid Extraction Summary */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Left Side: Extracted Skills & Keywords */}
                <div className="space-y-5">
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-white flex items-center gap-1.5 uppercase tracking-wider">
                      <Award className="w-4 h-4 text-indigo-400" />
                      Key Skills Needed ({selectedJob.extractedDetails?.skills?.length || 0})
                    </h4>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {selectedJob.extractedDetails?.skills?.map((skill, sIdx) => {
                        const isMissing = matchResult?.missingSkills?.includes(skill);
                        return (
                          <span
                            key={sIdx}
                            className={`px-2 py-0.5 rounded text-[10px] font-semibold flex items-center gap-1 ${
                              matchResult
                                ? isMissing
                                  ? 'bg-red-500/10 text-red-400 border border-red-500/20'
                                  : 'bg-teal-500/10 text-teal-400 border border-teal-500/20'
                                : 'bg-dark-bg/60 text-dark-text border border-dark-border/40'
                            }`}
                          >
                            {matchResult && (
                              isMissing ? <AlertTriangle className="w-2.5 h-2.5 shrink-0" /> : <CheckCircle className="w-2.5 h-2.5 shrink-0" />
                            )}
                            {skill}
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-white flex items-center gap-1.5 uppercase tracking-wider">
                      <TrendingUp className="w-4 h-4 text-teal-400" />
                      Industry Keywords
                    </h4>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {selectedJob.extractedDetails?.keywords?.map((kw, kwIdx) => (
                        <span key={kwIdx} className="bg-dark-bg/50 text-dark-muted border border-dark-border/30 px-2 py-0.5 rounded text-[10px] font-medium uppercase tracking-wide">
                          {kw}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-dark-bg/30 border border-dark-border/20 text-xs text-dark-muted flex items-start gap-2.5">
                    <Settings className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-white">Experience Required</p>
                      <p className="mt-0.5 leading-relaxed">
                        {selectedJob.extractedDetails?.experienceYears > 0
                          ? `This position specifies a minimum of ${selectedJob.extractedDetails.experienceYears} years of work experience.`
                          : 'No specific minimum years of experience were explicitly required.'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Right Side: Duties & Qualifications */}
                <div className="space-y-5">
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-white flex items-center gap-1.5 uppercase tracking-wider">
                      <Briefcase className="w-4 h-4 text-indigo-400" />
                      Extracted Duties
                    </h4>
                    <ul className="text-[11px] text-dark-muted space-y-2.5 pl-3 list-decimal leading-relaxed">
                      {selectedJob.extractedDetails?.responsibilities?.map((resp, respIdx) => (
                        <li key={respIdx} className="pl-1">{resp}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-white flex items-center gap-1.5 uppercase tracking-wider">
                      <BookOpen className="w-4 h-4 text-teal-400" />
                      Qualifications Required
                    </h4>
                    <ul className="text-[11px] text-dark-muted space-y-2.5 pl-3 list-disc leading-relaxed">
                      {selectedJob.extractedDetails?.qualifications?.map((qual, qualIdx) => (
                        <li key={qualIdx} className="pl-1">{qual}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Collapsible raw text view */}
              <div className="border-t border-dark-border/20 pt-5 space-y-2">
                <h4 className="text-xs font-bold text-white">Raw Job Description Text</h4>
                <div className="bg-dark-bg/60 p-4 rounded-xl border border-dark-border/25 max-h-40 overflow-y-auto text-[11px] text-dark-muted font-mono leading-relaxed whitespace-pre-wrap">
                  {selectedJob.rawText}
                </div>
              </div>
            </div>
          ) : (
            <div className="glass-panel rounded-2xl p-16 text-center text-dark-muted border border-dark-border/30 flex flex-col items-center justify-center space-y-4">
              <Briefcase className="w-12 h-12 text-dark-muted/30" />
              <div>
                <h3 className="text-base font-bold text-white">Select a Position</h3>
                <p className="text-xs text-dark-muted mt-1 max-w-sm mx-auto">
                  Click on an analyzed position from the left list, or add a new job description to run keyword matching and tailors.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Inline Plus icon helper
const PlusIcon = (props) => (
  <svg
    {...props}
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M5 12h14" />
    <path d="M12 5v14" />
  </svg>
);

export default Jobs;

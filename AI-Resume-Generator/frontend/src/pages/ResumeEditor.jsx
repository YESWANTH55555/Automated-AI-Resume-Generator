import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import ResumeTemplateRenderer from '../templates/ResumeTemplateRenderer';
import {
  FileText,
  Save,
  Download,
  Plus,
  Trash2,
  ChevronLeft,
  Briefcase,
  GraduationCap,
  Sparkles,
  Layers,
  ArrowDownToLine,
  Eye,
  AlertTriangle,
  History,
  FileSpreadsheet
} from 'lucide-react';

const ResumeEditor = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const previewRef = useRef(null);

  // Resume Document State
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saveLoading, setSaveLoading] = useState(false);
  const [exportLoading, setExportLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Active version in editor view
  const [selectedVersionIndex, setSelectedVersionIndex] = useState(0);

  // Form Editor Fields State
  const [title, setTitle] = useState('');
  const [templateId, setTemplateId] = useState('classic');
  const [resumeData, setResumeData] = useState({
    personal: { name: '', title: '', email: '', phone: '', location: '', linkedin: '', github: '', portfolio: '', summary: '' },
    skills: { languages: [], frontend: [], backend: [], database: [], tools: [], softSkills: [] },
    education: [],
    experience: [],
    internships: [],
    projects: [],
    certifications: [],
    achievements: []
  });

  // Active section inside the form editor tab
  const [activeTab, setActiveTab] = useState('personal');

  useEffect(() => {
    fetchResume();
  }, [id]);

  const fetchResume = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/resumes/${id}`);
      if (res.data.success) {
        const doc = res.data.data;
        setResume(doc);
        setTitle(doc.title);
        setTemplateId(doc.templateId);
        if (doc.data) {
          setResumeData(doc.data);
        }
        if (doc.versions && doc.versions.length > 0) {
          setSelectedVersionIndex(doc.versions.length - 1);
        }
      }
    } catch (err) {
      console.error('Error fetching resume:', err);
      setError('Failed to load the resume document.');
    } finally {
      setLoading(false);
    }
  };

  const handleLoadVersion = (idx) => {
    setSelectedVersionIndex(idx);
    const ver = resume.versions[idx];
    if (ver && ver.data) {
      setResumeData(ver.data);
    }
  };

  const handleSave = async () => {
    setSaveLoading(true);
    setError('');
    setSuccessMsg('');

    try {
      const res = await api.put(`/resumes/${id}`, {
        title,
        templateId,
        data: resumeData
      });

      if (res.data.success) {
        setSuccessMsg(res.data.message);
        setResume(res.data.data);
        setSelectedVersionIndex(res.data.data.versions.length - 1);
        setTimeout(() => setSuccessMsg(''), 4000);
      }
    } catch (err) {
      console.error('Error saving resume:', err);
      setError('Failed to save changes.');
    } finally {
      setSaveLoading(false);
    }
  };

  const handleExportPDF = async () => {
    if (!previewRef.current) return;
    setExportLoading(true);
    setError('');

    try {
      const previewHTML = previewRef.current.innerHTML;

      // Compile raw print-ready HTML page with CSS styles
      const compiledHTML = `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
            <title>${title}</title>
            <link href="https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css" rel="stylesheet">
            <style>
              @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=Outfit:wght@300;400;500;600;700;800;900&family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400&display=swap');
              
              body {
                background-color: white !important;
                color: #111827 !important;
                margin: 0;
                padding: 0;
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
              }
              .resume-a4-page {
                width: 210mm;
                height: 297mm;
                padding: 15mm;
                margin: 0 auto;
                box-sizing: border-box;
                background-color: white;
              }
              p, span, li, h1, h2, h3 {
                color: #111827 !important;
              }
            </style>
          </head>
          <body>
            <div class="resume-a4-page">
              ${previewHTML}
            </div>
          </body>
        </html>
      `;

      const response = await api.post(`/resumes/${id}/export/pdf`, { html: compiledHTML }, {
        responseType: 'blob'
      });

      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${title.replace(/\s+/g, '_')}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Error exporting PDF:', err);
      setError('Failed to generate PDF resume.');
    } finally {
      setExportLoading(false);
    }
  };

  const handleExportDOCX = async () => {
    setError('');
    try {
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
      console.error('Error exporting DOCX:', err);
      setError('Failed to download Word Document.');
    }
  };

  // Form Field Updates Helpers
  const updatePersonal = (field, val) => {
    setResumeData({
      ...resumeData,
      personal: {
        ...resumeData.personal,
        [field]: val
      }
    });
  };

  const updateSkillsArray = (category, valueString) => {
    // Split by comma and clean
    const arr = valueString.split(',').map(s => s.trim()).filter(Boolean);
    setResumeData({
      ...resumeData,
      skills: {
        ...resumeData.skills,
        [category]: arr
      }
    });
  };

  // List adding/removing/updating utilities
  const addListField = (section, initialObj) => {
    setResumeData({
      ...resumeData,
      [section]: [...(resumeData[section] || []), initialObj]
    });
  };

  const updateListField = (section, idx, field, val) => {
    const listCopy = [...(resumeData[section] || [])];
    listCopy[idx] = { ...listCopy[idx], [field]: val };
    setResumeData({ ...resumeData, [section]: listCopy });
  };

  const deleteListField = (section, idx) => {
    const listCopy = [...(resumeData[section] || [])];
    listCopy.splice(idx, 1);
    setResumeData({ ...resumeData, [section]: listCopy });
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-dark-muted text-xs font-semibold">Opening resume workspace...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Workspace Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-dark-border/20 pb-5">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/resume/history')}
            className="p-2 rounded-xl bg-dark-bg border border-dark-border/40 hover:border-dark-border hover:bg-dark-card text-dark-muted hover:text-white transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="bg-transparent border-0 border-b border-transparent hover:border-dark-border/60 focus:border-indigo-500 font-bold text-white text-lg focus:outline-none p-0 focus:ring-0 leading-tight w-64 md:w-80"
              />
            </div>
            <p className="text-[10px] text-dark-muted mt-1 font-semibold uppercase tracking-wider">
              Template: {templateId} | ATS MATCH SCORE: {resume?.matchScore || 0}%
            </p>
          </div>
        </div>

        {/* Global Save and Export controls */}
        <div className="flex items-center gap-2">
          {resume?.versions?.length > 1 && (
            <div className="flex items-center gap-1.5 mr-3 bg-dark-bg/60 border border-dark-border/30 rounded-xl px-3 py-1">
              <History className="w-3.5 h-3.5 text-indigo-400" />
              <select
                value={selectedVersionIndex}
                onChange={(e) => handleLoadVersion(Number(e.target.value))}
                className="bg-transparent text-[11px] font-bold text-white border-0 outline-none p-0 pr-6 select-clean focus:ring-0 focus:outline-none"
              >
                {resume.versions.map((ver, idx) => (
                  <option key={idx} value={idx} className="bg-dark-card text-white">
                    Version {ver.versionNumber} ({new Date(ver.updatedAt).toLocaleDateString()})
                  </option>
                ))}
              </select>
            </div>
          )}

          <select
            value={templateId}
            onChange={(e) => setTemplateId(e.target.value)}
            className="px-3 py-2 text-xs rounded-xl glass-input border border-dark-border/60 text-white font-semibold outline-none focus:ring-1 focus:ring-indigo-500"
          >
            <option value="classic" className="bg-dark-card">Classic ATS</option>
            <option value="modern" className="bg-dark-card">Modern Executive</option>
            <option value="minimal" className="bg-dark-card">Minimalist Elegant</option>
            <option value="two-column" className="bg-dark-card">Professional Split</option>
          </select>

          <button
            onClick={handleSave}
            disabled={saveLoading}
            className="p-2 md:px-4 md:py-2 rounded-xl bg-dark-bg border border-dark-border/60 hover:border-dark-border hover:bg-dark-card text-white text-xs font-semibold transition-all flex items-center gap-1.5"
            title="Save changes as a new version"
          >
            <Save className="w-3.5 h-3.5 text-indigo-400" />
            <span className="hidden md:inline">Save</span>
          </button>

          <button
            onClick={handleExportDOCX}
            className="p-2 md:px-4 md:py-2 rounded-xl bg-dark-bg border border-dark-border/60 hover:border-dark-border hover:bg-dark-card text-white text-xs font-semibold transition-all flex items-center gap-1.5"
            title="Download editable Word Document (.docx)"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-teal-400" />
            <span className="hidden md:inline">DOCX</span>
          </button>

          <button
            onClick={handleExportPDF}
            disabled={exportLoading}
            className="p-2 md:px-4 md:py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-all flex items-center gap-1.5 shadow-md shadow-indigo-600/10"
            title="Download printable PDF"
          >
            {exportLoading ? (
              <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <ArrowDownToLine className="w-3.5 h-3.5" />
            )}
            <span className="hidden md:inline">PDF</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-semibold flex items-center gap-2">
          <AlertTriangle className="w-4 h-4" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-4 rounded-xl bg-teal-500/10 border border-teal-500/20 text-teal-400 text-xs font-semibold flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-indigo-400" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Editor Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        {/* Left Side: Form Editor Panel */}
        <div className="glass-panel rounded-2xl border border-dark-border/30 overflow-hidden">
          {/* Sub-tabs bar */}
          <div className="flex bg-dark-bg/60 p-1 border-b border-dark-border/20 overflow-x-auto select-none scrollbar-none">
            {['personal', 'skills', 'experience', 'projects', 'education', 'certifications'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 text-[10px] uppercase font-bold rounded-xl transition-all whitespace-nowrap ${
                  activeTab === tab
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'text-dark-muted hover:text-white'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="p-6 space-y-4 max-h-[600px] overflow-y-auto">
            {/* 1. Personal Details Tab */}
            {activeTab === 'personal' && (
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-white flex items-center gap-1.5 uppercase">
                  Personal Details
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-dark-muted mb-1">Full Name</label>
                    <input
                      type="text"
                      value={resumeData.personal?.name || ''}
                      onChange={(e) => updatePersonal('name', e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-lg glass-input focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-dark-muted mb-1">Title</label>
                    <input
                      type="text"
                      value={resumeData.personal?.title || ''}
                      onChange={(e) => updatePersonal('title', e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-lg glass-input focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-dark-muted mb-1">Email Address</label>
                    <input
                      type="email"
                      value={resumeData.personal?.email || ''}
                      onChange={(e) => updatePersonal('email', e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-lg glass-input focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-dark-muted mb-1">Phone Number</label>
                    <input
                      type="text"
                      value={resumeData.personal?.phone || ''}
                      onChange={(e) => updatePersonal('phone', e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-lg glass-input focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-dark-muted mb-1">Location</label>
                    <input
                      type="text"
                      value={resumeData.personal?.location || ''}
                      onChange={(e) => updatePersonal('location', e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-lg glass-input focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-dark-muted mb-1">LinkedIn Profile</label>
                    <input
                      type="text"
                      value={resumeData.personal?.linkedin || ''}
                      onChange={(e) => updatePersonal('linkedin', e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-lg glass-input focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-dark-muted mb-1">GitHub Profile</label>
                    <input
                      type="text"
                      value={resumeData.personal?.github || ''}
                      onChange={(e) => updatePersonal('github', e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-lg glass-input focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-dark-muted mb-1">Portfolio Link</label>
                    <input
                      type="text"
                      value={resumeData.personal?.portfolio || ''}
                      onChange={(e) => updatePersonal('portfolio', e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-lg glass-input focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-dark-muted mb-1">Professional Summary</label>
                  <textarea
                    rows={4}
                    value={resumeData.personal?.summary || ''}
                    onChange={(e) => updatePersonal('summary', e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg glass-input focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
              </div>
            )}

            {/* 2. Skills Tab */}
            {activeTab === 'skills' && (
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-white uppercase">Technical Skills</h4>
                <p className="text-[10px] text-dark-muted">Separate skills with commas. (e.g. Node.js, Express, Koa)</p>

                {['languages', 'frontend', 'backend', 'database', 'tools', 'softSkills'].map((category) => {
                  const catLabel = category === 'softSkills' ? 'Soft Skills' : category.charAt(0).toUpperCase() + category.slice(1);
                  const currentVal = resumeData.skills?.[category] ? resumeData.skills[category].join(', ') : '';
                  return (
                    <div key={category}>
                      <label className="block text-[10px] font-bold uppercase text-dark-muted mb-1">{catLabel}</label>
                      <input
                        type="text"
                        value={currentVal}
                        onChange={(e) => updateSkillsArray(category, e.target.value)}
                        placeholder="e.g. Skill A, Skill B, Skill C"
                        className="w-full px-3 py-2 text-xs rounded-lg glass-input focus:ring-1 focus:ring-indigo-500"
                      />
                    </div>
                  );
                })}
              </div>
            )}

            {/* 3. Experience Tab */}
            {activeTab === 'experience' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h4 className="text-xs font-bold text-white uppercase">Work Experience</h4>
                  <button
                    onClick={() => addListField('experience', {
                      company: '', position: '', location: '', startDate: '', endDate: '', current: false, responsibilities: [], technologies: []
                    })}
                    className="flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg transition-colors"
                  >
                    <Plus className="w-3 h-3" />
                    Add Work
                  </button>
                </div>

                {resumeData.experience?.length === 0 ? (
                  <p className="text-center py-6 text-xs text-dark-muted">No experience entries.</p>
                ) : (
                  <div className="space-y-6">
                    {resumeData.experience?.map((exp, idx) => (
                      <div key={idx} className="p-4 rounded-xl bg-dark-bg/40 border border-dark-border/20 space-y-3 relative">
                        <button
                          onClick={() => deleteListField('experience', idx)}
                          className="absolute right-3 top-3 p-1 rounded-md text-dark-muted hover:text-red-400 hover:bg-red-500/10 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[9px] font-bold uppercase text-dark-muted mb-1">Company</label>
                            <input
                              type="text"
                              value={exp.company || ''}
                              onChange={(e) => updateListField('experience', idx, 'company', e.target.value)}
                              className="w-full px-2.5 py-1.5 text-xs rounded-lg glass-input focus:ring-1 focus:ring-indigo-500"
                            />
                          </div>
                          <div>
                            <label className="block text-[9px] font-bold uppercase text-dark-muted mb-1">Position / Role</label>
                            <input
                              type="text"
                              value={exp.position || ''}
                              onChange={(e) => updateListField('experience', idx, 'position', e.target.value)}
                              className="w-full px-2.5 py-1.5 text-xs rounded-lg glass-input focus:ring-1 focus:ring-indigo-500"
                            />
                          </div>
                          <div>
                            <label className="block text-[9px] font-bold uppercase text-dark-muted mb-1">Start Date</label>
                            <input
                              type="date"
                              value={exp.startDate ? exp.startDate.split('T')[0] : ''}
                              onChange={(e) => updateListField('experience', idx, 'startDate', e.target.value)}
                              className="w-full px-2.5 py-1.5 text-xs rounded-lg glass-input focus:ring-1 focus:ring-indigo-500"
                            />
                          </div>
                          <div>
                            <label className="block text-[9px] font-bold uppercase text-dark-muted mb-1">End Date</label>
                            <input
                              type="date"
                              disabled={exp.current}
                              value={exp.endDate ? exp.endDate.split('T')[0] : ''}
                              onChange={(e) => updateListField('experience', idx, 'endDate', e.target.value)}
                              className="w-full px-2.5 py-1.5 text-xs rounded-lg glass-input focus:ring-1 focus:ring-indigo-500 disabled:opacity-50"
                            />
                          </div>
                          <div className="flex items-center gap-2 col-span-2">
                            <input
                              type="checkbox"
                              checked={exp.current || false}
                              onChange={(e) => updateListField('experience', idx, 'current', e.target.checked)}
                              className="rounded bg-dark-bg border-dark-border text-indigo-600 focus:ring-0 focus:outline-none"
                              id={`exp-curr-${idx}`}
                            />
                            <label htmlFor={`exp-curr-${idx}`} className="text-[10px] text-dark-text font-semibold">I currently work here</label>
                          </div>
                          <div className="col-span-2">
                            <label className="block text-[9px] font-bold uppercase text-dark-muted mb-1">Location</label>
                            <input
                              type="text"
                              value={exp.location || ''}
                              onChange={(e) => updateListField('experience', idx, 'location', e.target.value)}
                              className="w-full px-2.5 py-1.5 text-xs rounded-lg glass-input focus:ring-1 focus:ring-indigo-500"
                            />
                          </div>
                        </div>

                        {/* Responsibilities list box */}
                        <div className="space-y-1">
                          <label className="block text-[9px] font-bold uppercase text-dark-muted">Responsibilities (One bullet per line)</label>
                          <textarea
                            rows={3}
                            value={exp.responsibilities ? exp.responsibilities.join('\n') : ''}
                            onChange={(e) => updateListField('experience', idx, 'responsibilities', e.target.value.split('\n'))}
                            placeholder="Developed microservices...&#10;Mentored 3 junior devs..."
                            className="w-full px-2.5 py-1.5 text-xs rounded-lg glass-input focus:ring-1 focus:ring-indigo-500 font-sans"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* 4. Projects Tab */}
            {activeTab === 'projects' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h4 className="text-xs font-bold text-white uppercase">Academic & Personal Projects</h4>
                  <button
                    onClick={() => addListField('projects', {
                      title: '', role: '', description: '', technologies: [], contributions: '', url: '', startDate: '', endDate: '', current: false
                    })}
                    className="flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg transition-colors"
                  >
                    <Plus className="w-3 h-3" />
                    Add Project
                  </button>
                </div>

                {resumeData.projects?.length === 0 ? (
                  <p className="text-center py-6 text-xs text-dark-muted">No projects added.</p>
                ) : (
                  <div className="space-y-6">
                    {resumeData.projects?.map((proj, idx) => (
                      <div key={idx} className="p-4 rounded-xl bg-dark-bg/40 border border-dark-border/20 space-y-3 relative">
                        <button
                          onClick={() => deleteListField('projects', idx)}
                          className="absolute right-3 top-3 p-1 rounded-md text-dark-muted hover:text-red-400 hover:bg-red-500/10 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div className="col-span-2">
                            <label className="block text-[9px] font-bold uppercase text-dark-muted mb-1">Project Title</label>
                            <input
                              type="text"
                              value={proj.title || ''}
                              onChange={(e) => updateListField('projects', idx, 'title', e.target.value)}
                              className="w-full px-2.5 py-1.5 text-xs rounded-lg glass-input"
                            />
                          </div>
                          <div>
                            <label className="block text-[9px] font-bold uppercase text-dark-muted mb-1">Role</label>
                            <input
                              type="text"
                              value={proj.role || ''}
                              onChange={(e) => updateListField('projects', idx, 'role', e.target.value)}
                              className="w-full px-2.5 py-1.5 text-xs rounded-lg glass-input"
                            />
                          </div>
                          <div>
                            <label className="block text-[9px] font-bold uppercase text-dark-muted mb-1">Project Link (URL)</label>
                            <input
                              type="text"
                              value={proj.url || ''}
                              onChange={(e) => updateListField('projects', idx, 'url', e.target.value)}
                              className="w-full px-2.5 py-1.5 text-xs rounded-lg glass-input"
                            />
                          </div>
                          <div className="col-span-2">
                            <label className="block text-[9px] font-bold uppercase text-dark-muted mb-1">Technologies Used (Commas)</label>
                            <input
                              type="text"
                              value={proj.technologies ? proj.technologies.join(', ') : ''}
                              onChange={(e) => updateListField('projects', idx, 'technologies', e.target.value.split(',').map(s => s.trim()).filter(Boolean))}
                              placeholder="React, Redux, PostgreSQL"
                              className="w-full px-2.5 py-1.5 text-xs rounded-lg glass-input"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-[9px] font-bold uppercase text-dark-muted mb-1">Project Description & Contributions</label>
                          <textarea
                            rows={3}
                            value={proj.contributions || ''}
                            onChange={(e) => updateListField('projects', idx, 'contributions', e.target.value)}
                            className="w-full px-2.5 py-1.5 text-xs rounded-lg glass-input font-sans"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* 5. Education Tab */}
            {activeTab === 'education' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h4 className="text-xs font-bold text-white uppercase">Education History</h4>
                  <button
                    onClick={() => addListField('education', {
                      institution: '', degree: '', field: '', startDate: '', endDate: '', current: false, gpa: '', coursework: []
                    })}
                    className="flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg transition-colors"
                  >
                    <Plus className="w-3 h-3" />
                    Add Education
                  </button>
                </div>

                {resumeData.education?.length === 0 ? (
                  <p className="text-center py-6 text-xs text-dark-muted">No education entries.</p>
                ) : (
                  <div className="space-y-6">
                    {resumeData.education?.map((edu, idx) => (
                      <div key={idx} className="p-4 rounded-xl bg-dark-bg/40 border border-dark-border/20 space-y-3 relative">
                        <button
                          onClick={() => deleteListField('education', idx)}
                          className="absolute right-3 top-3 p-1 rounded-md text-dark-muted hover:text-red-400 hover:bg-red-500/10 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div className="col-span-2">
                            <label className="block text-[9px] font-bold uppercase text-dark-muted mb-1">Institution Name</label>
                            <input
                              type="text"
                              value={edu.institution || ''}
                              onChange={(e) => updateListField('education', idx, 'institution', e.target.value)}
                              className="w-full px-2.5 py-1.5 text-xs rounded-lg glass-input"
                            />
                          </div>
                          <div>
                            <label className="block text-[9px] font-bold uppercase text-dark-muted mb-1">Degree</label>
                            <input
                              type="text"
                              value={edu.degree || ''}
                              onChange={(e) => updateListField('education', idx, 'degree', e.target.value)}
                              className="w-full px-2.5 py-1.5 text-xs rounded-lg glass-input"
                            />
                          </div>
                          <div>
                            <label className="block text-[9px] font-bold uppercase text-dark-muted mb-1">Field of Study</label>
                            <input
                              type="text"
                              value={edu.field || ''}
                              onChange={(e) => updateListField('education', idx, 'field', e.target.value)}
                              className="w-full px-2.5 py-1.5 text-xs rounded-lg glass-input"
                            />
                          </div>
                          <div>
                            <label className="block text-[9px] font-bold uppercase text-dark-muted mb-1">GPA</label>
                            <input
                              type="text"
                              value={edu.gpa || ''}
                              onChange={(e) => updateListField('education', idx, 'gpa', e.target.value)}
                              className="w-full px-2.5 py-1.5 text-xs rounded-lg glass-input"
                            />
                          </div>
                          <div>
                            <label className="block text-[9px] font-bold uppercase text-dark-muted mb-1">Graduation Date</label>
                            <input
                              type="date"
                              value={edu.endDate ? edu.endDate.split('T')[0] : ''}
                              onChange={(e) => updateListField('education', idx, 'endDate', e.target.value)}
                              className="w-full px-2.5 py-1.5 text-xs rounded-lg glass-input"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* 6. Certifications Tab */}
            {activeTab === 'certifications' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h4 className="text-xs font-bold text-white uppercase">Certifications</h4>
                  <button
                    onClick={() => addListField('certifications', {
                      title: '', issuer: '', issueDate: '', url: ''
                    })}
                    className="flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg transition-colors"
                  >
                    <Plus className="w-3 h-3" />
                    Add Certification
                  </button>
                </div>

                {resumeData.certifications?.length === 0 ? (
                  <p className="text-center py-6 text-xs text-dark-muted">No certifications added.</p>
                ) : (
                  <div className="space-y-4">
                    {resumeData.certifications?.map((cert, idx) => (
                      <div key={idx} className="p-4 rounded-xl bg-dark-bg/40 border border-dark-border/20 space-y-3 relative">
                        <button
                          onClick={() => deleteListField('certifications', idx)}
                          className="absolute right-3 top-3 p-1 rounded-md text-dark-muted hover:text-red-400 hover:bg-red-500/10 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div className="col-span-2">
                            <label className="block text-[9px] font-bold uppercase text-dark-muted mb-1">Certification Title</label>
                            <input
                              type="text"
                              value={cert.title || ''}
                              onChange={(e) => updateListField('certifications', idx, 'title', e.target.value)}
                              className="w-full px-2.5 py-1.5 text-xs rounded-lg glass-input"
                            />
                          </div>
                          <div>
                            <label className="block text-[9px] font-bold uppercase text-dark-muted mb-1">Issuer</label>
                            <input
                              type="text"
                              value={cert.issuer || ''}
                              onChange={(e) => updateListField('certifications', idx, 'issuer', e.target.value)}
                              className="w-full px-2.5 py-1.5 text-xs rounded-lg glass-input"
                            />
                          </div>
                          <div>
                            <label className="block text-[9px] font-bold uppercase text-dark-muted mb-1">Issue Date</label>
                            <input
                              type="date"
                              value={cert.issueDate ? cert.issueDate.split('T')[0] : ''}
                              onChange={(e) => updateListField('certifications', idx, 'issueDate', e.target.value)}
                              className="w-full px-2.5 py-1.5 text-xs rounded-lg glass-input"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Visual A4 Document Preview */}
        <div className="space-y-3 lg:sticky lg:top-6 select-text">
          <div className="flex justify-between items-center px-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-dark-muted flex items-center gap-1">
              <Eye className="w-3.5 h-3.5 text-indigo-400" />
              Document Preview (A4 Form Factor)
            </span>
            <span className="text-[9px] text-dark-muted font-medium">Scroll down to see the full page layout</span>
          </div>

          <div className="bg-white rounded-xl shadow-2xl p-6 overflow-hidden min-h-[750px] border border-gray-200">
            <div ref={previewRef} className="bg-white text-gray-900 select-text origin-top">
              <ResumeTemplateRenderer templateId={templateId} data={resumeData} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResumeEditor;

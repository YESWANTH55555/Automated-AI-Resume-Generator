import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import {
  FileText,
  Briefcase,
  UserCheck,
  Plus,
  ArrowRight,
  TrendingUp,
  FileEdit,
  Sparkles,
  ChevronRight
} from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    profileCompleteness: 0,
    resumeCount: 0,
    analyzedJobsCount: 0,
  });
  const [recentResumes, setRecentResumes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        // Fetch dashboard statistics
        const [profileRes, resumesRes, jobsRes] = await Promise.allSettled([
          api.get('/profile'),
          api.get('/resumes'),
          api.get('/jobs')
        ]);

        let completeness = 0;
        if (profileRes.status === 'fulfilled' && profileRes.value.data.success) {
          const profile = profileRes.value.data.data;
          // Calculate a basic profile completeness percentage
          let fields = 0;
          let filled = 0;
          
          if (profile) {
            // Personal
            fields += 1; if (profile.personal?.name) filled += 1;
            fields += 1; if (profile.personal?.summary) filled += 1;
            // Skills
            fields += 1; if (profile.skills?.languages?.length || profile.skills?.frontend?.length || profile.skills?.backend?.length) filled += 1;
            // Arrays
            fields += 1; if (profile.education?.length) filled += 1;
            fields += 1; if (profile.experience?.length) filled += 1;
            fields += 1; if (profile.projects?.length) filled += 1;
          }
          completeness = fields > 0 ? Math.round((filled / fields) * 100) : 0;
        }

        let resumeCount = 0;
        let resumes = [];
        if (resumesRes.status === 'fulfilled' && resumesRes.value.data.success) {
          resumes = resumesRes.value.data.data;
          resumeCount = resumes.length;
        }

        let jobsCount = 0;
        if (jobsRes.status === 'fulfilled' && jobsRes.value.data.success) {
          jobsCount = jobsRes.value.data.data.length;
        }

        setStats({
          profileCompleteness: completeness,
          resumeCount,
          analyzedJobsCount: jobsCount,
        });
        setRecentResumes(resumes.slice(0, 3)); // show top 3
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const quickActions = [
    {
      title: 'Update Profile',
      description: 'Fill in your education, skills, and experience to use for matching.',
      link: '/profile',
      icon: UserCheck,
      color: 'from-blue-600 to-indigo-600',
      shadow: 'shadow-blue-500/20'
    },
    {
      title: 'Analyze New Job',
      description: 'Upload a job description to extract keywords and calculate match score.',
      link: '/jobs',
      icon: Briefcase,
      color: 'from-emerald-600 to-teal-600',
      shadow: 'shadow-emerald-500/20'
    },
    {
      title: 'Generate Tailored Resume',
      description: 'Create a tailored, ATS-friendly resume based on optimized profile metrics.',
      link: '/resume/templates',
      icon: Sparkles,
      color: 'from-violet-600 to-purple-600',
      shadow: 'shadow-violet-500/20'
    }
  ];

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 glass-panel rounded-2xl p-6 md:p-8 shadow-glass border border-dark-border/40 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-[80px] pointer-events-none -mr-20 -mt-20"></div>
        <div className="relative z-10 space-y-2">
          <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
            Hello, {user?.name || 'User'}! 👋
          </h2>
          <p className="text-dark-muted max-w-lg">
            Welcome to your AI resume workspace. Optimize your profile details, upload job requirements, and generate tailored, fact-checked A4 resumes in one place.
          </p>
        </div>
        <Link
          to="/resume/templates"
          className="relative z-10 shrink-0 inline-flex items-center gap-2 py-3 px-5 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-semibold text-sm transition-all duration-200 shadow-lg shadow-indigo-600/20 group hover:shadow-indigo-500/30"
        >
          <span>Create Resume</span>
          <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform duration-200" />
        </Link>
      </div>

      {/* Grid Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Profile Completeness Card */}
        <div className="glass-panel rounded-2xl p-6 shadow-glass border border-dark-border/30 hover:border-indigo-500/30 transition-colors group">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-semibold text-dark-muted">Profile Completeness</span>
            <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-white">{stats.profileCompleteness}%</span>
            </div>
            {/* Progress bar */}
            <div className="w-full bg-dark-bg rounded-full h-2">
              <div
                className="bg-indigo-500 h-2 rounded-full transition-all duration-500"
                style={{ width: `${stats.profileCompleteness}%` }}
              ></div>
            </div>
            <Link
              to="/profile"
              className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold inline-flex items-center gap-1 mt-1 group-hover:translate-x-1 transition-transform"
            >
              Update profile details <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Resumes Count Card */}
        <div className="glass-panel rounded-2xl p-6 shadow-glass border border-dark-border/30 hover:border-teal-500/30 transition-colors group">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-semibold text-dark-muted">Tailored Resumes</span>
            <div className="p-2 rounded-lg bg-teal-500/10 text-teal-400">
              <FileText className="w-5 h-5" />
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-white">{stats.resumeCount}</span>
              <span className="text-xs text-dark-muted">saved versions</span>
            </div>
            <p className="text-xs text-dark-muted mt-2">
              Generate different resume versions customized for target job roles.
            </p>
            <Link
              to="/resume/history"
              className="text-xs text-teal-400 hover:text-teal-300 font-semibold inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform"
            >
              View history <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Analyzed Jobs Card */}
        <div className="glass-panel rounded-2xl p-6 shadow-glass border border-dark-border/30 hover:border-purple-500/30 transition-colors group">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-semibold text-dark-muted">Analyzed Jobs</span>
            <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400">
              <Briefcase className="w-5 h-5" />
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-white">{stats.analyzedJobsCount}</span>
              <span className="text-xs text-dark-muted">job descriptions</span>
            </div>
            <p className="text-xs text-dark-muted mt-2">
              Upload JDs to perform keyword checks and ATS compatibility scores.
            </p>
            <Link
              to="/jobs"
              className="text-xs text-purple-400 hover:text-purple-300 font-semibold inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform"
            >
              Analyze jobs <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Quick Actions & Recent Resumes */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Quick Actions (Main left grid column) */}
        <div className="lg:col-span-2 space-y-6">
          <h3 className="text-xl font-bold text-white tracking-wide">Quick Workflows</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <div
                  key={action.title}
                  onClick={() => navigate(action.link)}
                  className="glass-panel rounded-2xl p-5 shadow-glass border border-dark-border/30 hover:border-indigo-500/20 hover:-translate-y-1 transition-all duration-300 cursor-pointer flex flex-col justify-between group"
                >
                  <div>
                    <div className={`inline-flex p-2.5 rounded-xl bg-gradient-to-br ${action.color} text-white shadow-lg ${action.shadow} mb-4`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <h4 className="text-base font-bold text-white mb-2">{action.title}</h4>
                    <p className="text-xs text-dark-muted leading-relaxed mb-4">
                      {action.description}
                    </p>
                  </div>
                  <div className="flex items-center text-xs font-semibold text-indigo-400 group-hover:text-indigo-300 group-hover:gap-2 gap-1.5 transition-all">
                    <span>Get Started</span>
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Resumes (Right sidebar column) */}
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-bold text-white tracking-wide">Recent Resumes</h3>
            {recentResumes.length > 0 && (
              <Link to="/resume/history" className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold">
                See all
              </Link>
            )}
          </div>

          <div className="space-y-4">
            {loading ? (
              <div className="glass-panel rounded-xl p-6 text-center text-dark-muted border border-dark-border/30">
                <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                Loading resumes...
              </div>
            ) : recentResumes.length === 0 ? (
              <div className="glass-panel rounded-xl p-8 text-center text-dark-muted border border-dark-border/30 flex flex-col items-center justify-center space-y-4">
                <FileText className="w-10 h-10 text-dark-muted/40" />
                <div>
                  <p className="text-sm font-semibold text-white">No resumes created yet</p>
                  <p className="text-xs text-dark-muted mt-1">Start by choosing a template.</p>
                </div>
                <Link
                  to="/resume/templates"
                  className="py-2 px-4 rounded-lg bg-indigo-500 hover:bg-indigo-400 text-white font-semibold text-xs transition-all duration-200"
                >
                  Choose Template
                </Link>
              </div>
            ) : (
              recentResumes.map((resume) => (
                <div
                  key={resume._id}
                  className="glass-panel rounded-xl p-4 border border-dark-border/30 hover:border-indigo-500/20 transition-all flex items-center justify-between group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div className="overflow-hidden">
                      <h4 className="text-sm font-bold text-white truncate">{resume.title}</h4>
                      <p className="text-xs text-dark-muted mt-0.5">
                        Match Score: <span className="font-semibold text-teal-400">{resume.matchScore || 0}%</span>
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => navigate(`/resume/editor/${resume._id}`)}
                    className="p-2 rounded-lg bg-dark-bg text-dark-muted hover:text-white hover:bg-indigo-500/10 transition-colors ml-2"
                  >
                    <FileEdit className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

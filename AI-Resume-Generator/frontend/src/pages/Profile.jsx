import React, { useState } from 'react';
import { useProfile } from '../context/ProfileContext';

// Tabs
import PersonalTab from '../components/profile/PersonalTab';
import SkillsTab from '../components/profile/SkillsTab';
import EducationSection from '../components/profile/EducationSection';
import ExperienceSection from '../components/profile/ExperienceSection';
import InternshipSection from '../components/profile/InternshipSection';
import ProjectSection from '../components/profile/ProjectSection';
import CertificationSection from '../components/profile/CertificationSection';
import AchievementSection from '../components/profile/AchievementSection';

import {
  User,
  Award,
  GraduationCap,
  Briefcase,
  Folder,
  FileCheck,
  Trophy,
  Activity,
  CheckCircle2
} from 'lucide-react';

const Profile = () => {
  const { profile, loading, error } = useProfile();
  const [activeTab, setActiveTab] = useState('personal');

  // Calculate profile completeness score
  const calculateCompleteness = () => {
    if (!profile) return 0;
    
    let score = 0;
    const personal = profile.personal || {};
    const skills = profile.skills || {};

    // 1. Personal details (25 points total)
    if (personal.name) score += 5;
    if (personal.title) score += 5;
    if (personal.email) score += 5;
    if (personal.phone) score += 5;
    if (personal.location) score += 5;

    // 2. Summary (10 points)
    if (personal.summary) score += 10;

    // 3. Skills (15 points)
    const hasSkills = Object.values(skills).some(arr => Array.isArray(arr) && arr.length > 0);
    if (hasSkills) score += 15;

    // 4. Education (15 points)
    if (profile.education && profile.education.length > 0) score += 15;

    // 5. Work Experience / Internships (15 points)
    const hasWork = (profile.experience && profile.experience.length > 0) || 
                    (profile.internships && profile.internships.length > 0);
    if (hasWork) score += 15;

    // 6. Projects (10 points)
    if (profile.projects && profile.projects.length > 0) score += 10;

    // 7. Certifications / Achievements (10 points)
    const hasExtras = (profile.certifications && profile.certifications.length > 0) || 
                      (profile.achievements && profile.achievements.length > 0);
    if (hasExtras) score += 10;

    return score;
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-dark-muted text-sm font-medium">Syncing profile with database...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="glass-panel rounded-2xl p-8 border border-red-500/20 text-center max-w-lg mx-auto space-y-4">
        <p className="text-sm text-red-400 font-semibold">Error Loading Profile</p>
        <p className="text-xs text-dark-muted">{error}</p>
      </div>
    );
  }

  const completeness = calculateCompleteness();

  const tabs = [
    { id: 'personal', label: 'Personal Info', icon: User, component: PersonalTab },
    { id: 'skills', label: 'Skills Matrix', icon: Award, component: SkillsTab },
    { id: 'education', label: 'Education', icon: GraduationCap, component: EducationSection },
    { id: 'experience', label: 'Experience', icon: Briefcase, component: ExperienceSection },
    { id: 'internships', label: 'Internships', icon: Briefcase, component: InternshipSection },
    { id: 'projects', label: 'Projects', icon: Folder, component: ProjectSection },
    { id: 'certifications', label: 'Certifications', icon: FileCheck, component: CertificationSection },
    { id: 'achievements', label: 'Achievements', icon: Trophy, component: AchievementSection },
  ];

  const ActiveComponent = tabs.find(t => t.id === activeTab)?.component || PersonalTab;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Page Header */}
      <div>
        <h2 className="text-2xl font-bold text-white tracking-tight">Professional Profile</h2>
        <p className="text-xs text-dark-muted mt-1">Configure your master profile details. Changes made here will sync across all customized resumes.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        {/* Left Navigation Card & Progress */}
        <div className="lg:col-span-1 space-y-6">
          {/* Card */}
          <div className="glass-panel rounded-2xl p-5 border border-dark-border/30 space-y-4">
            {/* Header info */}
            <div>
              <h3 className="text-sm font-bold text-white leading-tight">
                {profile?.personal?.name || 'Your Professional Profile'}
              </h3>
              <p className="text-xs text-dark-muted truncate mt-0.5">
                {profile?.personal?.title || 'Fill details to begin'}
              </p>
            </div>

            {/* Completeness bar */}
            <div className="space-y-2 pt-2 border-t border-dark-border/20">
              <div className="flex justify-between items-center text-xs">
                <span className="text-dark-muted font-medium flex items-center gap-1">
                  <Activity className="w-3.5 h-3.5 text-indigo-400" />
                  Completeness
                </span>
                <span className="font-bold text-white">{completeness}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-dark-bg/60 overflow-hidden border border-dark-border/20">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-teal-400 transition-all duration-500 ease-out"
                  style={{ width: `${completeness}%` }}
                ></div>
              </div>
              {completeness === 100 && (
                <p className="text-[10px] text-teal-400 font-bold flex items-center gap-1 justify-center mt-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Profile 100% Complete!
                </p>
              )}
            </div>

            {/* Vert Tab links */}
            <div className="space-y-1.5 pt-3 border-t border-dark-border/20 hidden lg:block">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold tracking-wide transition-all duration-200 ${
                      isActive
                        ? 'bg-indigo-600/15 text-indigo-300 border border-indigo-500/30 shadow-indigo-600/5'
                        : 'text-dark-muted hover:text-white hover:bg-dark-border/20 border border-transparent'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-400' : ''}`} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Horiz tab links for mobile/tablet */}
          <div className="glass-panel rounded-xl p-3 border border-dark-border/30 block lg:hidden overflow-x-auto whitespace-nowrap scrollbar-thin">
            <div className="flex gap-2">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all duration-200 ${
                      isActive
                        ? 'bg-indigo-600/15 text-indigo-300 border border-indigo-500/30'
                        : 'text-dark-muted hover:text-white hover:bg-dark-border/20 border border-transparent'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Active Form Pane */}
        <div className="lg:col-span-3">
          <div className="glass-panel rounded-2xl p-6 md:p-8 border border-dark-border/30 shadow-glass min-h-[450px]">
            <ActiveComponent />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;

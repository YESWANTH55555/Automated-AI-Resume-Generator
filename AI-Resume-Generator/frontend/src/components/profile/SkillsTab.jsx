import React, { useState, useEffect } from 'react';
import { useProfile } from '../../context/ProfileContext';
import { Plus, X, Award, AlertCircle, Save } from 'lucide-react';

const SkillsTab = () => {
  const { profile, updateSkills } = useProfile();
  
  // Local state for skills
  const [skillsState, setSkillsState] = useState({
    languages: [],
    frontend: [],
    backend: [],
    database: [],
    tools: [],
    softSkills: []
  });

  // Local state for inputs
  const [inputs, setInputs] = useState({
    languages: '',
    frontend: '',
    backend: '',
    database: '',
    tools: '',
    softSkills: ''
  });

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  // Sync state with profile
  useEffect(() => {
    if (profile?.skills) {
      setSkillsState({
        languages: profile.skills.languages || [],
        frontend: profile.skills.frontend || [],
        backend: profile.skills.backend || [],
        database: profile.skills.database || [],
        tools: profile.skills.tools || [],
        softSkills: profile.skills.softSkills || []
      });
    }
  }, [profile]);

  const handleInputChange = (category, val) => {
    setInputs(prev => ({ ...prev, [category]: val }));
  };

  const addSkill = (category) => {
    const value = inputs[category].trim();
    if (!value) return;

    // Check duplicate
    if (skillsState[category].some(s => s.toLowerCase() === value.toLowerCase())) {
      setInputs(prev => ({ ...prev, [category]: '' }));
      return;
    }

    const updatedList = [...skillsState[category], value];
    const newSkillsState = { ...skillsState, [category]: updatedList };
    
    setSkillsState(newSkillsState);
    setInputs(prev => ({ ...prev, [category]: '' }));
  };

  const removeSkill = (category, indexToRemove) => {
    const updatedList = skillsState[category].filter((_, idx) => idx !== indexToRemove);
    const newSkillsState = { ...skillsState, [category]: updatedList };
    setSkillsState(newSkillsState);
  };

  const handleKeyDown = (e, category) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addSkill(category);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage('');
    const res = await updateSkills(skillsState);
    setSaving(false);
    if (res.success) {
      setMessage('Skills updated successfully!');
      setTimeout(() => setMessage(''), 3000);
    } else {
      setMessage('Failed to update skills: ' + res.message);
    }
  };

  const skillCategories = [
    { key: 'languages', label: 'Languages', placeholder: 'e.g. JavaScript, Python, Java' },
    { key: 'frontend', label: 'Frontend Technologies', placeholder: 'e.g. React, Tailwind CSS, Vue' },
    { key: 'backend', label: 'Backend Technologies', placeholder: 'e.g. Node.js, Express, Django' },
    { key: 'database', label: 'Databases', placeholder: 'e.g. MongoDB, PostgreSQL, Redis' },
    { key: 'tools', label: 'Tools & DevOps', placeholder: 'e.g. Git, Docker, AWS, Webpack' },
    { key: 'softSkills', label: 'Soft Skills', placeholder: 'e.g. Leadership, Agile, Communication' }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-dark-border/30">
        <div>
          <h3 className="text-lg font-bold text-white">Skills Matrix</h3>
          <p className="text-xs text-dark-muted">Categorize your professional skills. These are compared during job matches.</p>
        </div>
        <div className="flex items-center gap-3">
          {message && (
            <span className={`text-xs font-semibold ${message.includes('failed') ? 'text-red-400' : 'text-teal-400'}`}>
              {message}
            </span>
          )}
          <button
            onClick={handleSave}
            disabled={saving}
            className="py-2 px-5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition-all duration-200 shadow-lg shadow-indigo-600/25 flex items-center gap-2"
          >
            {saving ? (
              <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <Save className="w-3.5 h-3.5" />
            )}
            <span>Save Skills</span>
          </button>
        </div>
      </div>

      {/* Grid of Skill Categories */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {skillCategories.map(cat => (
          <div key={cat.key} className="glass-panel rounded-xl p-5 border border-dark-border/20 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Award className="w-4 h-4 text-indigo-400" />
                <h4 className="text-sm font-bold text-white">{cat.label}</h4>
              </div>

              {/* Tag Input */}
              <div className="flex gap-2 mb-4">
                <input
                  type="text"
                  placeholder={cat.placeholder}
                  value={inputs[cat.key]}
                  onChange={e => handleInputChange(cat.key, e.target.value)}
                  onKeyDown={e => handleKeyDown(e, cat.key)}
                  className="flex-1 px-3 py-1.5 rounded-lg glass-input text-xs"
                />
                <button
                  onClick={() => addSkill(cat.key)}
                  className="p-1.5 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border border-indigo-500/20 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Badges container */}
            <div className="flex flex-wrap gap-2 min-h-16 p-2.5 rounded-lg bg-dark-bg/40 border border-dark-border/10">
              {skillsState[cat.key].length === 0 ? (
                <span className="text-[11px] text-dark-muted self-center mx-auto italic">
                  No tags added yet.
                </span>
              ) : (
                skillsState[cat.key].map((skill, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-indigo-500/10 text-indigo-300 text-xs border border-indigo-500/20"
                  >
                    <span>{skill}</span>
                    <button
                      onClick={() => removeSkill(cat.key, index)}
                      className="text-indigo-400 hover:text-red-400 transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SkillsTab;

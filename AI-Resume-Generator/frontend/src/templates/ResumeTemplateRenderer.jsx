import React from 'react';

// Helper to format Date strings
const formatDate = (dateStr) => {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  } catch (e) {
    return dateStr;
  }
};

// ==========================================
// 1. CLASSIC TEMPLATE (ATS/Traditional)
// ==========================================
const ClassicTemplate = ({ data }) => {
  const { personal = {}, skills = {}, education = [], experience = [], internships = [], projects = [], certifications = [], achievements = [] } = data;

  return (
    <div className="font-serif text-gray-900 leading-normal text-xs p-2">
      {/* Header */}
      <div className="text-center border-b border-gray-400 pb-2 mb-3">
        <h1 className="text-2xl font-bold tracking-wide uppercase text-black">{personal.name || 'Your Name'}</h1>
        <p className="text-sm font-semibold text-gray-700 mt-0.5">{personal.title}</p>
        <div className="flex flex-wrap justify-center gap-x-3 gap-y-1 text-[10px] text-gray-600 mt-1 font-sans">
          {personal.email && <span>{personal.email}</span>}
          {personal.phone && <span>{personal.phone}</span>}
          {personal.location && <span>{personal.location}</span>}
          {personal.linkedin && <span className="underline">{personal.linkedin}</span>}
          {personal.github && <span className="underline">{personal.github}</span>}
          {personal.portfolio && <span className="underline">{personal.portfolio}</span>}
        </div>
      </div>

      {/* Summary */}
      {personal.summary && (
        <div className="mb-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-black border-b border-gray-300 pb-0.5 mb-1 font-sans">Professional Summary</h2>
          <p className="text-gray-800 leading-relaxed font-serif text-[11px]">{personal.summary}</p>
        </div>
      )}

      {/* Skills */}
      {Object.values(skills).some(arr => arr && arr.length > 0) && (
        <div className="mb-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-black border-b border-gray-300 pb-0.5 mb-1 font-sans">Technical Skills</h2>
          <div className="space-y-1 font-serif text-[11px]">
            {Object.keys(skills).map(category => {
              const items = skills[category];
              if (!items || items.length === 0) return null;
              const catName = category.charAt(0).toUpperCase() + category.slice(1);
              return (
                <div key={category} className="grid grid-cols-6 gap-2">
                  <span className="font-bold text-gray-800 col-span-1 text-[10px] uppercase font-sans">{catName}:</span>
                  <span className="text-gray-700 col-span-5">{items.join(', ')}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Experience */}
      {experience.length > 0 && (
        <div className="mb-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-black border-b border-gray-300 pb-0.5 mb-1 font-sans">Professional Experience</h2>
          <div className="space-y-2">
            {experience.map((exp, idx) => (
              <div key={idx} className="text-[11px]">
                <div className="flex justify-between items-baseline font-bold font-sans">
                  <span>{exp.position} - <span className="italic font-normal">{exp.company}</span></span>
                  <span className="text-[10px] font-normal text-gray-600">
                    {formatDate(exp.startDate)} – {exp.current ? 'Present' : formatDate(exp.endDate)}
                  </span>
                </div>
                {exp.location && <p className="text-[10px] text-gray-500 italic -mt-0.5">{exp.location}</p>}
                
                {/* Responsibilities */}
                {exp.responsibilities && exp.responsibilities.length > 0 && (
                  <ul className="list-disc list-outside pl-4 mt-1 space-y-0.5 text-gray-800">
                    {exp.responsibilities.map((resp, rIdx) => resp.trim() && <li key={rIdx}>{resp}</li>)}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Internships */}
      {internships.length > 0 && (
        <div className="mb-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-black border-b border-gray-300 pb-0.5 mb-1 font-sans">Internships</h2>
          <div className="space-y-2">
            {internships.map((intern, idx) => (
              <div key={idx} className="text-[11px]">
                <div className="flex justify-between items-baseline font-bold font-sans">
                  <span>{intern.position} - <span className="italic font-normal">{intern.company}</span></span>
                  <span className="text-[10px] font-normal text-gray-600">
                    {formatDate(intern.startDate)} – {intern.current ? 'Present' : formatDate(intern.endDate)}
                  </span>
                </div>
                {intern.location && <p className="text-[10px] text-gray-500 italic -mt-0.5">{intern.location}</p>}
                {intern.description && <p className="text-gray-700 italic mt-0.5">{intern.description}</p>}
                {intern.responsibilities && intern.responsibilities.length > 0 && (
                  <ul className="list-disc list-outside pl-4 mt-1 space-y-0.5 text-gray-800">
                    {intern.responsibilities.map((resp, rIdx) => resp.trim() && <li key={rIdx}>{resp}</li>)}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Projects */}
      {projects.length > 0 && (
        <div className="mb-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-black border-b border-gray-300 pb-0.5 mb-1 font-sans">Academic & Personal Projects</h2>
          <div className="space-y-2">
            {projects.map((proj, idx) => (
              <div key={idx} className="text-[11px]">
                <div className="flex justify-between items-baseline font-sans font-bold">
                  <span>{proj.title} {proj.role && <span className="font-normal text-[10px] text-gray-600">({proj.role})</span>}</span>
                  <span className="text-[10px] font-normal text-gray-600">
                    {formatDate(proj.startDate)} – {proj.current ? 'Present' : formatDate(proj.endDate)}
                  </span>
                </div>
                {proj.technologies && proj.technologies.length > 0 && (
                  <p className="text-[10px] text-gray-700 font-sans mt-0.5">
                    <span className="font-semibold">Technologies:</span> {proj.technologies.join(', ')}
                  </p>
                )}
                {proj.contributions && <p className="text-gray-800 mt-1 leading-relaxed">{proj.contributions}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Education */}
      {education.length > 0 && (
        <div className="mb-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-black border-b border-gray-300 pb-0.5 mb-1 font-sans">Education</h2>
          <div className="space-y-2">
            {education.map((edu, idx) => (
              <div key={idx} className="text-[11px] flex justify-between items-start font-sans">
                <div>
                  <h3 className="font-bold text-gray-900">{edu.institution}</h3>
                  <p className="text-gray-700">{edu.degree} in {edu.field}</p>
                  {edu.coursework && edu.coursework.length > 0 && (
                    <p className="text-[9px] text-gray-500 mt-0.5 font-serif">Coursework: {edu.coursework.join(', ')}</p>
                  )}
                </div>
                <div className="text-right text-[10px]">
                  <span className="font-semibold text-gray-700">
                    {formatDate(edu.startDate)} – {edu.current ? 'Present' : formatDate(edu.endDate)}
                  </span>
                  {edu.gpa && <p className="text-gray-600 mt-0.5">GPA: {edu.gpa}</p>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Certifications & Achievements */}
      {(certifications.length > 0 || achievements.length > 0) && (
        <div className="grid grid-cols-2 gap-4">
          {certifications.length > 0 && (
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-black border-b border-gray-300 pb-0.5 mb-1 font-sans">Certifications</h2>
              <ul className="list-disc pl-4 space-y-0.5 text-[10px] text-gray-800 font-sans">
                {certifications.map((cert, idx) => (
                  <li key={idx}>
                    <span className="font-semibold">{cert.title}</span> – <span className="italic">{cert.issuer}</span> ({formatDate(cert.issueDate)})
                  </li>
                ))}
              </ul>
            </div>
          )}

          {achievements.length > 0 && (
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-black border-b border-gray-300 pb-0.5 mb-1 font-sans">Achievements</h2>
              <ul className="list-disc pl-4 space-y-0.5 text-[10px] text-gray-800 font-sans">
                {achievements.map((ach, idx) => (
                  <li key={idx}>
                    <span className="font-semibold">{ach.title}</span>: {ach.description}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ==========================================
// 2. MODERN TEMPLATE (Creative/Vibrant Accent)
// ==========================================
const ModernTemplate = ({ data }) => {
  const { personal = {}, skills = {}, education = [], experience = [], internships = [], projects = [], certifications = [], achievements = [] } = data;

  return (
    <div className="font-sans text-gray-800 leading-normal text-xs p-2">
      {/* Header with background block */}
      <div className="bg-indigo-900 text-white p-4 rounded-xl mb-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight">{personal.name || 'Your Name'}</h1>
          <p className="text-sm font-semibold text-indigo-200 mt-0.5 uppercase tracking-wider">{personal.title || 'Full Stack Developer'}</p>
        </div>
        <div className="text-[10px] text-indigo-100 space-y-0.5 text-left md:text-right font-medium">
          {personal.email && <p>{personal.email}</p>}
          {personal.phone && <p>{personal.phone}</p>}
          {personal.location && <p>{personal.location}</p>}
          <div className="flex gap-2 mt-1 justify-start md:justify-end">
            {personal.linkedin && <span className="bg-indigo-800 px-2 py-0.5 rounded text-[9px]">{personal.linkedin}</span>}
            {personal.github && <span className="bg-indigo-800 px-2 py-0.5 rounded text-[9px]">{personal.github}</span>}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Main Content Column (Experience, Projects, etc.) */}
        <div className="col-span-2 space-y-4">
          {/* Summary */}
          {personal.summary && (
            <div className="space-y-1">
              <h2 className="text-[11px] font-bold text-indigo-700 uppercase tracking-widest border-b border-indigo-100 pb-1">About Me</h2>
              <p className="text-gray-700 leading-relaxed text-[11px]">{personal.summary}</p>
            </div>
          )}

          {/* Experience */}
          {experience.length > 0 && (
            <div className="space-y-2">
              <h2 className="text-[11px] font-bold text-indigo-700 uppercase tracking-widest border-b border-indigo-100 pb-1">Work History</h2>
              <div className="space-y-3">
                {experience.map((exp, idx) => (
                  <div key={idx} className="relative pl-3 border-l-2 border-indigo-200">
                    <div className="absolute w-2 h-2 rounded-full bg-indigo-500 -left-[5px] top-1"></div>
                    <div className="flex justify-between items-baseline font-bold">
                      <span className="text-gray-900">{exp.position}</span>
                      <span className="text-[10px] font-normal text-indigo-600 font-semibold bg-indigo-50 px-2 py-0.5 rounded">
                        {formatDate(exp.startDate)} – {exp.current ? 'Present' : formatDate(exp.endDate)}
                      </span>
                    </div>
                    <p className="text-[10px] text-gray-500 font-semibold italic">{exp.company} {exp.location ? `| ${exp.location}` : ''}</p>
                    
                    {exp.responsibilities && exp.responsibilities.length > 0 && (
                      <ul className="list-disc list-outside pl-4 mt-1.5 space-y-0.5 text-gray-700 text-[11px]">
                        {exp.responsibilities.map((resp, rIdx) => resp.trim() && <li key={rIdx}>{resp}</li>)}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Projects */}
          {projects.length > 0 && (
            <div className="space-y-2">
              <h2 className="text-[11px] font-bold text-indigo-700 uppercase tracking-widest border-b border-indigo-100 pb-1">Key Projects</h2>
              <div className="space-y-3">
                {projects.map((proj, idx) => (
                  <div key={idx} className="bg-gray-50 p-2.5 rounded-lg border border-gray-150">
                    <div className="flex justify-between items-baseline font-bold">
                      <span className="text-gray-900 text-[11px]">{proj.title}</span>
                      <span className="text-[9px] font-normal text-gray-500">
                        {formatDate(proj.startDate)} – {proj.current ? 'Present' : formatDate(proj.endDate)}
                      </span>
                    </div>
                    {proj.role && <p className="text-[9px] text-indigo-600 font-semibold uppercase tracking-wider">{proj.role}</p>}
                    {proj.technologies && proj.technologies.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1">
                        {proj.technologies.map((t, tIdx) => (
                          <span key={tIdx} className="bg-indigo-50 text-indigo-700 text-[9px] px-1.5 py-0.5 rounded font-semibold">{t}</span>
                        ))}
                      </div>
                    )}
                    {proj.contributions && <p className="text-gray-700 mt-1.5 text-[11px] leading-relaxed">{proj.contributions}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar Column (Skills, Education, Certs) */}
        <div className="col-span-1 space-y-4 border-l border-gray-100 pl-4">
          {/* Skills */}
          {Object.values(skills).some(arr => arr && arr.length > 0) && (
            <div className="space-y-2">
              <h2 className="text-[11px] font-bold text-indigo-700 uppercase tracking-widest border-b border-indigo-100 pb-1">Skills</h2>
              <div className="space-y-2.5">
                {Object.keys(skills).map(category => {
                  const items = skills[category];
                  if (!items || items.length === 0) return null;
                  const catName = category.charAt(0).toUpperCase() + category.slice(1);
                  return (
                    <div key={category}>
                      <h3 className="text-[9px] font-extrabold uppercase text-gray-500 tracking-wider mb-1">{catName}</h3>
                      <div className="flex flex-wrap gap-1">
                        {items.map((skill, sIdx) => (
                          <span key={sIdx} className="bg-gray-100 text-gray-800 px-1.5 py-0.5 rounded text-[10px] font-medium border border-gray-200">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Education */}
          {education.length > 0 && (
            <div className="space-y-2">
              <h2 className="text-[11px] font-bold text-indigo-700 uppercase tracking-widest border-b border-indigo-100 pb-1">Education</h2>
              <div className="space-y-3">
                {education.map((edu, idx) => (
                  <div key={idx} className="text-[10px]">
                    <h3 className="font-bold text-gray-900 leading-tight">{edu.institution}</h3>
                    <p className="text-gray-700 font-semibold">{edu.degree} in {edu.field}</p>
                    <p className="text-[9px] text-indigo-600 font-semibold mt-0.5">{formatDate(edu.startDate)} – {formatDate(edu.endDate)}</p>
                    {edu.gpa && <p className="text-gray-500 mt-0.5 font-bold">GPA: {edu.gpa}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Certifications */}
          {certifications.length > 0 && (
            <div className="space-y-2">
              <h2 className="text-[11px] font-bold text-indigo-700 uppercase tracking-widest border-b border-indigo-100 pb-1">Certifications</h2>
              <div className="space-y-2">
                {certifications.map((cert, idx) => (
                  <div key={idx} className="text-[10px] bg-gray-50 p-2 rounded border border-gray-250">
                    <h3 className="font-bold text-gray-900 leading-tight">{cert.title}</h3>
                    <p className="text-gray-500 font-semibold">{cert.issuer}</p>
                    <p className="text-[9px] text-gray-400 font-semibold mt-0.5">{formatDate(cert.issueDate)}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 3. MINIMAL TEMPLATE (Elegant/Typographic)
// ==========================================
const MinimalTemplate = ({ data }) => {
  const { personal = {}, skills = {}, education = [], experience = [], internships = [], projects = [], certifications = [], achievements = [] } = data;

  return (
    <div className="font-sans text-gray-800 leading-relaxed text-xs p-2 max-w-2xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-light text-gray-900 tracking-tight uppercase leading-none">{personal.name || 'Your Name'}</h1>
        <p className="text-xs uppercase font-bold tracking-widest text-indigo-600 mt-1">{personal.title}</p>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-gray-500 mt-3 font-semibold">
          {personal.email && <span>{personal.email}</span>}
          {personal.phone && <span>{personal.phone}</span>}
          {personal.location && <span>{personal.location}</span>}
          {personal.linkedin && <span className="underline">{personal.linkedin}</span>}
          {personal.github && <span className="underline">{personal.github}</span>}
        </div>
      </div>

      {/* Summary */}
      {personal.summary && (
        <div className="mb-5">
          <p className="text-[11px] text-gray-600 leading-relaxed border-l-2 border-indigo-400 pl-3 italic">{personal.summary}</p>
        </div>
      )}

      {/* Skills */}
      {Object.values(skills).some(arr => arr && arr.length > 0) && (
        <div className="mb-5">
          <h2 className="text-[10px] font-bold uppercase tracking-widest text-gray-900 border-b border-gray-200 pb-1 mb-2">Capabilities</h2>
          <div className="flex flex-wrap gap-2 text-[10px]">
            {Object.keys(skills).map(category => {
              const items = skills[category];
              if (!items || items.length === 0) return null;
              return items.map((skill, sIdx) => (
                <span key={`${category}-${sIdx}`} className="bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200 rounded px-2.5 py-1 transition-colors">
                  {skill}
                </span>
              ));
            })}
          </div>
        </div>
      )}

      {/* Experience */}
      {experience.length > 0 && (
        <div className="mb-5">
          <h2 className="text-[10px] font-bold uppercase tracking-widest text-gray-900 border-b border-gray-200 pb-1 mb-2">Experience</h2>
          <div className="space-y-3">
            {experience.map((exp, idx) => (
              <div key={idx} className="text-[11px]">
                <div className="flex justify-between items-baseline font-semibold text-gray-900">
                  <span>{exp.position} at {exp.company}</span>
                  <span className="text-[9px] font-normal text-gray-500 font-mono">
                    {formatDate(exp.startDate)} – {exp.current ? 'Present' : formatDate(exp.endDate)}
                  </span>
                </div>
                {exp.location && <p className="text-[9px] text-gray-400 italic -mt-0.5">{exp.location}</p>}
                {exp.responsibilities && exp.responsibilities.length > 0 && (
                  <ul className="list-disc pl-4 mt-1 space-y-0.5 text-gray-600">
                    {exp.responsibilities.map((resp, rIdx) => resp.trim() && <li key={rIdx}>{resp}</li>)}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Projects */}
      {projects.length > 0 && (
        <div className="mb-5">
          <h2 className="text-[10px] font-bold uppercase tracking-widest text-gray-900 border-b border-gray-200 pb-1 mb-2">Projects</h2>
          <div className="space-y-3">
            {projects.map((proj, idx) => (
              <div key={idx} className="text-[11px]">
                <div className="flex justify-between items-baseline font-semibold text-gray-900">
                  <span>{proj.title} <span className="font-normal text-[9px] text-gray-500">| {proj.role}</span></span>
                  <span className="text-[9px] font-normal text-gray-500 font-mono">
                    {formatDate(proj.startDate)} – {proj.current ? 'Present' : formatDate(proj.endDate)}
                  </span>
                </div>
                {proj.technologies && proj.technologies.length > 0 && (
                  <p className="text-[9px] text-indigo-500 mt-0.5">
                    {proj.technologies.join(' · ')}
                  </p>
                )}
                {proj.contributions && <p className="text-gray-600 mt-1">{proj.contributions}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Education */}
      {education.length > 0 && (
        <div className="mb-5">
          <h2 className="text-[10px] font-bold uppercase tracking-widest text-gray-900 border-b border-gray-200 pb-1 mb-2">Education</h2>
          <div className="space-y-3">
            {education.map((edu, idx) => (
              <div key={idx} className="text-[11px] flex justify-between items-start">
                <div>
                  <h3 className="font-semibold text-gray-900">{edu.institution}</h3>
                  <p className="text-gray-600">{edu.degree} in {edu.field}</p>
                </div>
                <div className="text-right text-[9px] font-mono text-gray-500">
                  <span>{formatDate(edu.startDate)} – {formatDate(edu.endDate)}</span>
                  {edu.gpa && <p className="text-gray-400 mt-0.5">GPA {edu.gpa}</p>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// ==========================================
// 4. TWO-COLUMN TEMPLATE (Sleek Professional)
// ==========================================
const TwoColumnTemplate = ({ data }) => {
  const { personal = {}, skills = {}, education = [], experience = [], internships = [], projects = [], certifications = [], achievements = [] } = data;

  return (
    <div className="font-sans text-gray-800 leading-normal text-xs p-2">
      {/* Top Banner (Name & Contact details) */}
      <div className="border-b border-indigo-900 pb-4 mb-4 flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-indigo-950">{personal.name || 'Your Name'}</h1>
          <p className="text-xs uppercase font-extrabold tracking-wider text-indigo-600 mt-0.5">{personal.title}</p>
        </div>
        <div className="text-[10px] text-gray-600 text-right space-y-0.5">
          {personal.email && <p>{personal.email}</p>}
          {personal.phone && <p>{personal.phone}</p>}
          {personal.location && <p>{personal.location}</p>}
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Left Column (Narrow - Skills, Edu, Certs, Social Links) */}
        <div className="col-span-4 space-y-5">
          {/* Social Details */}
          {(personal.linkedin || personal.github || personal.portfolio) && (
            <div className="space-y-1.5">
              <h2 className="text-[10px] font-extrabold uppercase text-indigo-950 tracking-widest border-b border-gray-200 pb-0.5">Links</h2>
              <div className="space-y-0.5 text-[10px] text-gray-600 truncate">
                {personal.linkedin && <p><span className="font-semibold text-indigo-900">LinkedIn:</span> {personal.linkedin}</p>}
                {personal.github && <p><span className="font-semibold text-indigo-900">GitHub:</span> {personal.github}</p>}
                {personal.portfolio && <p><span className="font-semibold text-indigo-900">Portfolio:</span> {personal.portfolio}</p>}
              </div>
            </div>
          )}

          {/* Capabilities / Skills */}
          {Object.values(skills).some(arr => arr && arr.length > 0) && (
            <div className="space-y-2.5">
              <h2 className="text-[10px] font-extrabold uppercase text-indigo-950 tracking-widest border-b border-gray-200 pb-0.5">Skills</h2>
              {Object.keys(skills).map(category => {
                const items = skills[category];
                if (!items || items.length === 0) return null;
                const catName = category.charAt(0).toUpperCase() + category.slice(1);
                return (
                  <div key={category} className="space-y-0.5">
                    <h3 className="text-[8px] font-black uppercase text-indigo-600 tracking-wider">{catName}</h3>
                    <p className="text-[10px] text-gray-700 leading-tight">{items.join(', ')}</p>
                  </div>
                );
              })}
            </div>
          )}

          {/* Education */}
          {education.length > 0 && (
            <div className="space-y-2">
              <h2 className="text-[10px] font-extrabold uppercase text-indigo-950 tracking-widest border-b border-gray-200 pb-0.5">Education</h2>
              <div className="space-y-3">
                {education.map((edu, idx) => (
                  <div key={idx} className="text-[10px] space-y-0.5">
                    <h3 className="font-bold text-gray-900 leading-tight">{edu.institution}</h3>
                    <p className="text-gray-700 leading-tight">{edu.degree}</p>
                    <p className="text-[8px] text-indigo-600 font-bold">{formatDate(edu.startDate)} – {formatDate(edu.endDate)}</p>
                    {edu.gpa && <p className="text-gray-500 font-bold">GPA: {edu.gpa}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Certifications */}
          {certifications.length > 0 && (
            <div className="space-y-2">
              <h2 className="text-[10px] font-extrabold uppercase text-indigo-950 tracking-widest border-b border-gray-200 pb-0.5">Certifications</h2>
              <div className="space-y-2">
                {certifications.map((cert, idx) => (
                  <div key={idx} className="text-[10px] space-y-0.5">
                    <h3 className="font-bold text-gray-900 leading-tight">{cert.title}</h3>
                    <p className="text-[9px] text-gray-500 leading-none">{cert.issuer}</p>
                    <p className="text-[8px] text-gray-400 font-bold">{formatDate(cert.issueDate)}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column (Wide - Summary, Work history, Projects) */}
        <div className="col-span-8 space-y-5">
          {/* Summary */}
          {personal.summary && (
            <div className="space-y-1">
              <h2 className="text-[10px] font-extrabold uppercase text-indigo-950 tracking-widest border-b border-gray-200 pb-0.5">Summary</h2>
              <p className="text-gray-700 text-[11px] leading-relaxed">{personal.summary}</p>
            </div>
          )}

          {/* Professional Experience */}
          {experience.length > 0 && (
            <div className="space-y-2">
              <h2 className="text-[10px] font-extrabold uppercase text-indigo-950 tracking-widest border-b border-gray-200 pb-0.5">Experience</h2>
              <div className="space-y-3">
                {experience.map((exp, idx) => (
                  <div key={idx} className="text-[11px]">
                    <div className="flex justify-between items-baseline font-bold text-gray-900">
                      <span>{exp.position}</span>
                      <span className="text-[9px] font-bold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded">
                        {formatDate(exp.startDate)} – {exp.current ? 'Present' : formatDate(exp.endDate)}
                      </span>
                    </div>
                    <p className="text-[10px] text-gray-500 font-semibold italic">{exp.company} {exp.location ? `| ${exp.location}` : ''}</p>
                    
                    {exp.responsibilities && exp.responsibilities.length > 0 && (
                      <ul className="list-disc list-outside pl-4 mt-1 space-y-0.5 text-gray-700">
                        {exp.responsibilities.map((resp, rIdx) => resp.trim() && <li key={rIdx}>{resp}</li>)}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Academic Projects */}
          {projects.length > 0 && (
            <div className="space-y-2">
              <h2 className="text-[10px] font-extrabold uppercase text-indigo-950 tracking-widest border-b border-gray-200 pb-0.5">Projects</h2>
              <div className="space-y-3">
                {projects.map((proj, idx) => (
                  <div key={idx} className="text-[11px]">
                    <div className="flex justify-between items-baseline font-bold text-gray-900">
                      <span>{proj.title}</span>
                      <span className="text-[9px] font-normal text-gray-500">
                        {formatDate(proj.startDate)} – {formatDate(proj.endDate)}
                      </span>
                    </div>
                    {proj.role && <p className="text-[9px] text-indigo-600 font-bold uppercase tracking-wider">{proj.role}</p>}
                    {proj.contributions && <p className="text-gray-700 mt-1">{proj.contributions}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ==========================================
// MAIN EXPORTED COMPONENT RENDERER
// ==========================================
const ResumeTemplateRenderer = ({ templateId = 'classic', data = {} }) => {
  if (!data) return null;

  switch (templateId) {
    case 'modern':
      return <ModernTemplate data={data} />;
    case 'minimal':
      return <MinimalTemplate data={data} />;
    case 'two-column':
      return <TwoColumnTemplate data={data} />;
    case 'classic':
    default:
      return <ClassicTemplate data={data} />;
  }
};

export default ResumeTemplateRenderer;

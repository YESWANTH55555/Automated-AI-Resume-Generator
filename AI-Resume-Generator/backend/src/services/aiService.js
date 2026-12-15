const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize Gemini client if API key is provided
let genAI = null;
if (process.env.GEMINI_API_KEY) {
  genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
} else {
  console.warn('WARNING: GEMINI_API_KEY is not configured in backend .env file. Running in Demo/Mock mode.');
}

/**
 * Extracts key details from a Job Description text.
 * @param {string} rawText 
 * @returns {Promise<object>}
 */
const analyzeJobDescription = async (rawText) => {
  if (!rawText) {
    throw new Error('Raw text is required for job description analysis.');
  }

  if (!genAI) {
    return getMockJDAnalysis(rawText);
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const prompt = `
      You are an expert recruitment ATS (Applicant Tracking System) parser and technical recruiter.
      Analyze the following Job Description (JD) text and extract key details:
      1. Technical and soft skills mentioned in the job description.
      2. Important industry keywords and buzzwords.
      3. Primary responsibilities and day-to-day duties.
      4. Essential qualifications and requirements (degrees, certifications, experience).
      5. Minimum or preferred years of experience required (extract as a number, default to 0 if not specified).

      Job Description:
      """
      ${rawText}
      """

      You MUST respond with a valid JSON object matching the following structure:
      {
        "skills": ["skill1", "skill2"],
        "keywords": ["keyword1", "keyword2"],
        "responsibilities": ["responsibility1", "responsibility2"],
        "qualifications": ["qualification1", "qualification2"],
        "experienceYears": 3
      }
    `;

    const response = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: 'application/json',
      },
    });

    const responseText = response.response.text();
    return JSON.parse(responseText);
  } catch (error) {
    console.error('Gemini JD analysis error:', error);
    // Fall back to mock analysis to keep the application running
    return getMockJDAnalysis(rawText);
  }
};

/**
 * Tailors a resume profile based on a job description.
 * Strictly adheres to the facts in the user's profile to prevent AI hallucinations.
 * @param {object} profile 
 * @param {object} jobDetails 
 * @returns {Promise<object>}
 */
const tailorResume = async (profile, jobDetails) => {
  if (!profile || !jobDetails) {
    throw new Error('Profile and Job Details are required for resume tailoring.');
  }

  if (!genAI) {
    return getMockTailoredResume(profile, jobDetails);
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const prompt = `
      You are an expert resume writer. Your job is to optimize a user's professional profile to match a specific Job Description (JD).
      
      CRITICAL REQUIREMENT (FACTUAL INTEGRITY):
      - DO NOT invent new skills, certifications, tools, projects, employers, degrees, or awards.
      - You can ONLY use and refine the details provided in the User Profile.
      - You may change the wording and emphasize certain aspects of their experience, project contributions, and summaries to align with the Job Description's keywords and skills, but the underlying facts must remain 100% true.
      - If the user doesn't have a skill or experience, DO NOT add it.
      
      Job Details:
      - Title: ${jobDetails.title}
      - Company: ${jobDetails.company || 'Target Company'}
      - Skills Needed: ${jobDetails.extractedDetails?.skills?.join(', ') || ''}
      - Keywords Needed: ${jobDetails.extractedDetails?.keywords?.join(', ') || ''}
      - Responsibilities: ${jobDetails.extractedDetails?.responsibilities?.join('; ') || ''}
      
      User Profile:
      ${JSON.stringify({
        personal: profile.personal,
        skills: profile.skills,
        experience: profile.experience,
        internships: profile.internships,
        projects: profile.projects
      }, null, 2)}

      Please return a valid JSON object matching the following structure.
      Only return values for the fields provided. If experience/internships/projects are empty, return empty arrays.
      In the experience, internships, and projects arrays, return the items in the same order as in the User Profile, but with the 'responsibilities', 'achievements', 'description', or 'contributions' fields optimized and rewritten as tailored professional bullet points.

      JSON structure to return:
      {
        "personal": {
          "summary": "Optimized professional summary statement that highlights matching skills and experience"
        },
        "experience": [
          {
            "_id": "experience_id_from_profile",
            "responsibilities": ["optimized bullet point 1 using job keywords", "optimized bullet point 2"],
            "achievements": ["optimized achievement 1", "optimized achievement 2"]
          }
        ],
        "internships": [
          {
            "_id": "internship_id_from_profile",
            "responsibilities": ["optimized bullet point 1", "optimized bullet point 2"],
            "achievements": ["optimized achievement 1"]
          }
        ],
        "projects": [
          {
            "_id": "project_id_from_profile",
            "contributions": "Optimized project contributions and impact narrative"
          }
        ]
      }
    `;

    const response = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: 'application/json',
      },
    });

    const responseText = response.response.text();
    const tailoredUpdates = JSON.parse(responseText);

    // Merge updates into the original profile to return a complete tailored profile object
    const tailoredProfile = JSON.parse(JSON.stringify(profile));

    if (tailoredUpdates.personal?.summary) {
      tailoredProfile.personal.summary = tailoredUpdates.personal.summary;
    }

    if (Array.isArray(tailoredUpdates.experience)) {
      tailoredUpdates.experience.forEach(update => {
        const exp = tailoredProfile.experience.find(e => e._id.toString() === update._id.toString());
        if (exp) {
          if (update.responsibilities) exp.responsibilities = update.responsibilities;
          if (update.achievements) exp.achievements = update.achievements;
        }
      });
    }

    if (Array.isArray(tailoredUpdates.internships)) {
      tailoredUpdates.internships.forEach(update => {
        const intern = tailoredProfile.internships.find(i => i._id.toString() === update._id.toString());
        if (intern) {
          if (update.responsibilities) intern.responsibilities = update.responsibilities;
          if (update.achievements) intern.achievements = update.achievements;
        }
      });
    }

    if (Array.isArray(tailoredUpdates.projects)) {
      tailoredUpdates.projects.forEach(update => {
        const proj = tailoredProfile.projects.find(p => p._id.toString() === update._id.toString());
        if (proj) {
          if (update.contributions) proj.contributions = update.contributions;
        }
      });
    }

    return tailoredProfile;
  } catch (error) {
    console.error('Gemini resume tailoring error:', error);
    return getMockTailoredResume(profile, jobDetails);
  }
};

// ========================================================
// MOCK FALLBACK FUNCTIONS (FOR DEMO/TESTING WITHOUT KEYS)
// ========================================================

const getMockJDAnalysis = (rawText) => {
  const lowercaseText = rawText.toLowerCase();
  
  // Extract mock skills based on simple keywords found in the text
  const skillKeywords = {
    react: 'React.js',
    vue: 'Vue.js',
    angular: 'Angular',
    node: 'Node.js',
    express: 'Express.js',
    javascript: 'JavaScript',
    typescript: 'TypeScript',
    python: 'Python',
    mongodb: 'MongoDB',
    sql: 'SQL',
    postgresql: 'PostgreSQL',
    docker: 'Docker',
    kubernetes: 'Kubernetes',
    aws: 'AWS',
    git: 'Git',
    tailored: 'Tailwind CSS',
    css: 'CSS',
    html: 'HTML',
    rest: 'REST APIs',
    graphql: 'GraphQL',
    agile: 'Agile Methodology',
  };

  const skills = [];
  const keywords = [];
  
  Object.keys(skillKeywords).forEach(key => {
    if (lowercaseText.includes(key)) {
      skills.push(skillKeywords[key]);
      keywords.push(key.toUpperCase());
    }
  });

  // Default fallbacks if text is too short or doesn't match
  if (skills.length === 0) {
    skills.push('Software Engineering', 'Problem Solving', 'Git');
    keywords.push('DEVELOPMENT', 'COLLABORATION', 'OPTIMIZATION');
  }

  // Extract responsibilities
  const responsibilities = [
    'Design, develop, and maintain high-performance web applications.',
    'Collaborate with cross-functional teams to build new product features.',
    'Write clean, maintainable, and testable code following best practices.',
    'Optimize application speed, responsiveness, and ATS compatibility.'
  ];

  // Extract qualifications
  const qualifications = [
    'Bachelor’s degree in Computer Science, engineering, or related field.',
    'Strong knowledge of core algorithms, data structures, and system design.',
    'Familiarity with modern version control systems like Git.'
  ];

  // Extract experience years (regex search)
  let experienceYears = 2; // Default
  const expMatch = rawText.match(/(\d+)\+?\s*years?/i);
  if (expMatch) {
    experienceYears = parseInt(expMatch[1]);
  }

  return {
    skills,
    keywords,
    responsibilities,
    qualifications,
    experienceYears
  };
};

const getMockTailoredResume = (profile, jobDetails) => {
  const tailoredProfile = JSON.parse(JSON.stringify(profile));
  const targetTitle = jobDetails.title || 'Software Engineer';
  const targetCompany = jobDetails.company || 'Target Company';

  // Optimize summary
  const summaryText = tailoredProfile.personal?.summary || '';
  tailoredProfile.personal.summary = `Result-oriented professional tailored for the ${targetTitle} role at ${targetCompany}. ` +
    `Leveraging strong experience in ${(tailoredProfile.skills?.languages || []).concat(tailoredProfile.skills?.frontend || []).slice(0, 3).join(', ')} ` +
    `to deliver high-quality, ATS-optimized solutions. ${summaryText}`;

  // Optimize experience bullet points (prepend/enhance with job description keywords)
  if (Array.isArray(tailoredProfile.experience)) {
    tailoredProfile.experience = tailoredProfile.experience.map(exp => {
      const resp = exp.responsibilities || [];
      const updatedResp = resp.map(bullet => {
        if (bullet.toLowerCase().includes('develop') || bullet.toLowerCase().includes('build')) {
          return `${bullet} aligned with ${targetTitle} best practices.`;
        }
        return bullet;
      });
      return { ...exp, responsibilities: updatedResp };
    });
  }

  // Optimize projects
  if (Array.isArray(tailoredProfile.projects)) {
    tailoredProfile.projects = tailoredProfile.projects.map(proj => {
      const currentCont = proj.contributions || '';
      return {
        ...proj,
        contributions: `Optimized project deliverables using ${(proj.technologies || []).slice(0, 2).join(' and ')} for modern web performance: ${currentCont}`
      };
    });
  }

  return tailoredProfile;
};

module.exports = {
  analyzeJobDescription,
  tailorResume
};

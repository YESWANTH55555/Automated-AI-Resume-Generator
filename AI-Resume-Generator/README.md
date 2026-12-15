# AI-Powered Automated Resume Generator & Job-Specific Resume Optimization System

A comprehensive full-stack web application that allows users to manage their professional profile, analyze job descriptions (using PDF, DOCX, or text inputs), match their profiles against target jobs with an estimated ATS score, and generate factually verified, tailored resumes.

## Features

- **Secure Authentication**: JWT-based user login & registration.
- **Profile Management**: Structure-rich management for personal info, experience, internships, education, skills, projects, certifications, and achievements.
- **AI Job Description Analysis**: Extracts skills, keywords, responsibilities, tools, and qualifications.
- **Profile-JD Matching**: Calculates overall and category-specific match scores, highlights skill gaps, and suggests modifications.
- **AI-Powered Fact-Checked Resume Tailoring**: Customizes summaries and work bullet points using *only* verified information from the user's profile (strictly prevents AI hallucinations).
- **Live Resume Editor & Interactive A4 Preview**: Fine-tune sections while watching an exact A4 page layout re-render dynamically.
- **Multi-Template Support**: Includes Classic (ATS-friendly), Modern, Minimal, and Professional Two-Column layouts.
- **Exporting Options**: Download tailored resumes as A4 PDF (rendered via Puppeteer) or editable DOCX.
- **Resume History & Versioning**: Revisit, duplicate, modify, or delete previously generated resumes.

---

## Folder Structure

```
ai-resume-generator/
├── backend/          # Node.js + Express.js + MongoDB API Server
├── frontend/         # React + Vite + Tailwind CSS dashboard UI
├── uploads/          # Temporary directory for file parsing
└── README.md
```

---

## Setup Instructions

### Prerequisites
- **Node.js**: v18+ (tested on v24.x)
- **MongoDB**: Installed and running locally, or a MongoDB Atlas connection string.
- **API Key**: A Gemini API key or OpenAI API key for AI-related operations.

### Backend Setup
1. Navigate to the `backend` folder.
2. Copy `.env.example` to `.env` and fill in the configuration values.
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the backend server in development mode:
   ```bash
   npm run dev
   ```

### Frontend Setup
1. Navigate to the `frontend` folder.
2. Copy `.env.example` to `.env`.
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the Vite development server:
   ```bash
   npm run dev
   ```

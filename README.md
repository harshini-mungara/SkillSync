# SkillSync

AI-Powered Skill Gap Analyzer

## Overview

SkillSync is a web application that helps students identify skill gaps between their resume and a target job role. Users can upload their resume, select a job role, and receive an analysis of detected skills, missing skills, and a personalized learning roadmap.

This project was developed as a student mini project using React, Node.js, Express, PDF parsing, and OpenAI.

---

## Features

- User Login and Signup
- Upload Resume in PDF format
- Extract text from resumes
- AI-based skill detection
- Compare resume skills with job role requirements
- Identify missing skills
- Generate a learning roadmap
- Support for multiple job roles
- Simple and responsive user interface

---

## Supported Job Roles

- Frontend Developer
- Backend Developer
- Full Stack Developer
- Data Analyst
- Data Scientist
- DevOps Engineer
- Mobile App Developer
- UI/UX Designer
- Software Engineer

---

## Tech Stack

### Frontend
- React.js
- React Router
- CSS

### Backend
- Node.js
- Express.js
- Multer
- PDF-Parse

### AI
- OpenAI API

---

## Project Workflow

1. User logs into the application.
2. User uploads a resume in PDF format.
3. User selects a target job role.
4. Resume text is extracted from the PDF.
5. AI identifies skills present in the resume.
6. Skills are compared with the selected role requirements.
7. Missing skills are calculated.
8. A learning roadmap is generated and displayed.

---

## Installation

### Clone Repository

```bash
git clone https://github.com/harshini-mungara/SkillSync.git
cd SkillSync
```

### Backend Setup

```bash
cd backend
npm install
node server.js
```

### Frontend Setup

```bash
cd frontend
npm install
npm start
```

---

## Environment Variables

Create a `.env` file inside the backend folder:

```env
PORT=5000
OPENAI_API_KEY=your_openai_api_key
```

---

## Future Enhancements

- Resume score calculation
- Course recommendations
- Skill progress tracking
- Database integration
- Job recommendation system
- Interview preparation suggestions

---

## Author

**Harshini Mungara**

GitHub: https://github.com/harshini-mungara

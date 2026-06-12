import { useLocation, useNavigate } from "react-router-dom";
import { useEffect } from "react";

// Predefined student-level catalog mapping missing skills to suggested learning resources
const skillResources = {
  "react": ["React Docs (react.dev)", "freeCodeCamp React Tutorial"],
  "javascript": ["MDN JavaScript Guide", "JavaScript.info Course"],
  "html": ["MDN HTML Basics", "W3Schools HTML Tutorial"],
  "css": ["MDN CSS Basics", "CSS-Tricks Guides"],
  "git": ["Git Official Book (git-scm.com)", "GitHub Learning Guides"],
  "node": ["Node.js Documentation", "The Net Ninja Node.js Guide"],
  "express": ["ExpressJS Official Site", "freeCodeCamp Express course"],
  "sql": ["SQLBolt Tutorial", "W3Schools SQL Tutorial"],
  "api": ["Postman Learning Portal", "REST API Tutorial"],
  "docker": ["Docker Get Started docs", "Docker Handbook by freeCodeCamp"],
  "python": ["Python Org Docs", "Python for Beginners (freeCodeCamp)"],
  "excel": ["Microsoft Excel Training", "Chandoo Excel Guides"],
  "statistics": ["Khan Academy Statistics", "StatQuest YouTube Series"],
  "pandas": ["Pandas Documentation", "Kaggle Pandas Course"],
  "figma": ["Figma Learn Guides", "Figma Design Youtube Tutorial"],
  "sketch": ["Sketch Official Guides", "Sketch 101 tutorials"],
  "wireframing": ["Balsamiq Wireframing Tutorials", "CareerFoundry Wireframe Guide"],
  "prototyping": ["Figma Prototyping Docs", "InVision Prototyping guide"],
  "user research": ["Nielsen Norman UX Research", "Interaction Design Foundation Guide"],
  "ui design": ["Refactoring UI Book", "UX Collective UI basics"],
  "kotlin": ["Kotlin Documentation", "Kotlin Android Tutorial"],
  "java": ["Java Official dev.java Portal", "Java for Beginners Course"],
  "android studio": ["Android Developer Docs", "Android Studio basics tutorial"],
  "xml": ["MDN XML Guide", "W3Schools XML Tutorial"],
  "tensorflow": ["TensorFlow Quickstart", "Google ML Crash Course"],
  "pytorch": ["PyTorch Tutorials", "Deep Learning with PyTorch Book"],
  "scikit-learn": ["Scikit-learn Documentation", "ML with Scikit-learn Tutorial"],
  "numpy": ["NumPy Quickstart Guide", "NumPy User Guide"],
  "r": ["R Project Documentation", "R for Data Science Book"],
  "machine learning": ["Andrew Ng Course on Coursera", "Google Machine Learning course"],
  "networking": ["Cisco Academy Networking", "CompTIA Network+ Tutorial"],
  "linux": ["Linux Journey Guide", "The Linux Command Line Book"],
  "wireshark": ["Wireshark User Guides", "Wireshark University Tutorials"],
  "security": ["CompTIA Security+ Guides", "Cybrary Security Basics Course"],
  "firewalls": ["Fortinet Firewall Basics", "Palo Alto Firewall Guide"],
  "aws": ["AWS Cloud Practitioner Docs", "AWS Getting Started tutorials"],
  "azure": ["Microsoft Learn Azure Basics", "Azure Fundamentals Guides"],
  "kubernetes": ["Kubernetes Official Tutorials", "KubeAcademy basics"],
  "data structures": ["GeeksforGeeks Data Structures", "LeetCode Learn Series"],
  "algorithms": ["GeeksforGeeks Algorithms Guide", "LeetCode practice problems"],
  "selenium": ["Selenium Documentation", "Selenium WebDriver Course"],
  "cypress": ["Cypress Documentation", "Cypress testing tutorial"],
  "testing": ["Software Testing Fundamentals", "Guru99 QA course"],
  "jenkins": ["Jenkins User Documentation", "Jenkins Pipeline Guide"],
  "ci/cd": ["GitLab CI/CD guide", "GitHub Actions Docs"],
  "spring boot": ["Spring Boot Reference Guides", "Baeldung Spring Boot Tutorial"],
  "maven": ["Apache Maven tutorials", "Baeldung Maven guides"],
  "hibernate": ["Hibernate User Guides", "Baeldung Hibernate Course"],
  "django": ["Django Girls Tutorial", "Django Documentation"],
  "flask": ["Flask Quickstart guide", "Corey Schafer Flask playlist"]
};

// Categorization helper function
const categorizeSkills = (skills = []) => {
  const categoryMapping = {
    "Frontend": ["react", "javascript", "html", "css", "figma", "sketch", "wireframing", "prototyping", "ui design", "tailwind", "typescript", "redux", "xml"],
    "Backend": ["node", "express", "api", "python", "kotlin", "java", "r", "machine learning", "tensorflow", "pytorch", "scikit-learn", "django", "flask", "spring boot", "hibernate", "statistics"],
    "Database": ["sql", "mongodb", "postgresql", "mysql", "sqlite", "excel", "pandas", "numpy"],
    "Tools": ["git", "docker", "kubernetes", "networking", "linux", "wireshark", "security", "firewalls", "aws", "azure", "selenium", "cypress", "testing", "jenkins", "ci/cd", "maven", "powerbi", "tableau", "android studio"]
  };

  const categorized = {
    Frontend: [],
    Backend: [],
    Database: [],
    Tools: []
  };

  skills.forEach(skill => {
    let bucketed = false;
    for (const [catName, skillList] of Object.entries(categoryMapping)) {
      if (skillList.includes(skill.toLowerCase())) {
        categorized[catName].push(skill);
        bucketed = true;
        break;
      }
    }
    if (!bucketed) {
      categorized.Tools.push(skill);
    }
  });

  return categorized;
};

function Dashboard() {
  const location = useLocation();
  const navigate = useNavigate();
  const data = location.state || {};

  const { detectedSkills, missingSkills, learningRoadmap, role, matchPercentage, resumePreview } = data;

  // Simple authentication validation check
  useEffect(() => {
    const userEmail = localStorage.getItem("userEmail");
    if (!userEmail) {
      navigate("/");
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("userEmail");
    navigate("/");
  };

  const handleUploadNew = () => {
    navigate("/upload");
  };

  // Redirect if accessed directly without analysis data
  if (!detectedSkills || !missingSkills) {
    return (
      <div className="glass-container text-center">
        <h2 className="page-title">Dashboard</h2>
        <p className="page-subtitle">No resume analysis data found.</p>
        <button className="btn-primary" onClick={handleUploadNew}>
          Go to Upload Page
        </button>
      </div>
    );
  }

  const categorizedDetected = categorizeSkills(detectedSkills);

  return (
    <div style={{ width: "100%", maxWidth: "800px" }}>
      {/* Student Top Bar */}
      <div className="student-navbar">
        <div className="brand">
          <div className="brand-dot"></div>
          SkillSync Dashboard
        </div>
        <span className="nav-link" onClick={handleLogout}>Logout</span>
      </div>

      <div className="glass-container glass-container-large">
        {/* Header segment with selected role & simple match score */}
        <div className="dashboard-header" style={{ borderBottom: "1px solid var(--glass-border)", paddingBottom: "15px", marginBottom: "25px" }}>
          <div>
            <span style={{ fontSize: "12px", color: "var(--primary)", fontWeight: "600", textTransform: "uppercase" }}>
              Target Role
            </span>
            <h2 style={{ fontSize: "24px", color: "#fff", marginTop: "4px" }}>{role}</h2>
          </div>
          
          <div style={{ textAlign: "right" }}>
            <span style={{ fontSize: "12px", color: "var(--text-muted)", fontWeight: "600", textTransform: "uppercase" }}>
              Match Score
            </span>
            <div style={{ 
              fontSize: "24px", 
              fontWeight: "700", 
              color: matchPercentage >= 70 ? "var(--success)" : matchPercentage >= 40 ? "var(--primary)" : "var(--warning)" 
            }}>
              {matchPercentage}%
            </div>
          </div>
        </div>

        {/* 1. Resume Preview section (First 300 characters scrollable) */}
        <div className="dashboard-card" style={{ marginBottom: "25px" }}>
          <h3 style={{ fontSize: "15px", color: "var(--primary)" }}>
            <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" style={{ marginRight: "6px", verticalAlign: "middle" }}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Resume Text Preview
          </h3>
          <div style={{
            maxHeight: "95px",
            overflowY: "auto",
            padding: "12px 16px",
            background: "rgba(10, 15, 30, 0.6)",
            border: "1px solid var(--glass-border)",
            borderRadius: "10px",
            fontSize: "12px",
            color: "var(--text-muted)",
            lineHeight: "1.6",
            fontFamily: "monospace",
            whiteSpace: "pre-wrap",
            marginTop: "10px"
          }}>
            {resumePreview || "No resume text extracted."}
          </div>
        </div>

        {/* 2. Detected Skills (categorized Frontend, Backend, Database, Tools) */}
        <div className="dashboard-card" style={{ marginBottom: "25px" }}>
          <h3 className="card-title-success">
            <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Detected Skills
          </h3>
          
          <div style={{ display: "flex", flexDirection: "column", gap: "14px", marginTop: "12px" }}>
            {Object.entries(categorizedDetected).map(([catName, skillList]) => {
              if (skillList.length === 0) return null;
              return (
                <div key={catName} style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  <span style={{ fontSize: "11px", fontWeight: "600", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.03em" }}>
                    {catName}
                  </span>
                  <div className="skills-list">
                    {skillList.map((skill, idx) => (
                      <span key={idx} className="badge badge-success">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
            
            {detectedSkills.length === 0 && (
              <span className="empty-state-text">No technical skills detected from your resume.</span>
            )}
          </div>
        </div>

        {/* 3. Missing Skills */}
        <div className="dashboard-card" style={{ marginBottom: "25px" }}>
          <h3 className="card-title-warning">
            <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            Missing Skills
          </h3>
          <div className="skills-list" style={{ marginTop: "12px" }}>
            {missingSkills.length > 0 ? (
              missingSkills.map((skill, index) => (
                <span key={index} className="badge badge-warning">
                  {skill}
                </span>
              ))
            ) : (
              <span className="empty-state-text" style={{ color: "var(--success)" }}>
                Perfect fit! No missing skills detected.
              </span>
            )}
          </div>
        </div>

        {/* 4. Learning Roadmap (numbered list) */}
        <div className="dashboard-card" style={{ marginBottom: "25px" }}>
          <h3 className="card-title-primary">
            <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
            Learning Roadmap
          </h3>
          <div style={{ marginTop: "16px" }}>
            {learningRoadmap && learningRoadmap.length > 0 ? (
              <ol className="roadmap-steps">
                {learningRoadmap.map((step, index) => (
                  <li key={index} className="roadmap-step">
                    <span className="roadmap-number">{index + 1}</span>
                    <div style={{ fontSize: "13px" }}>{step}</div>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="empty-state-text">No roadmap steps generated.</p>
            )}
          </div>
        </div>

        {/* 5. Suggested Resources */}
        <div className="dashboard-card" style={{ marginBottom: "25px" }}>
          <h3 style={{ fontSize: "15px", color: "var(--primary)" }}>
            <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" style={{ marginRight: "6px", verticalAlign: "middle" }}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
            </svg>
            Suggested Learning Resources
          </h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "14px", marginTop: "12px" }}>
            {missingSkills.length > 0 ? (
              missingSkills.map((skill, index) => {
                const resources = skillResources[skill.toLowerCase()] || ["Online Documentation", "Tutorial Video"];
                return (
                  <div key={index} style={{ borderBottom: "1px solid rgba(255, 255, 255, 0.04)", paddingBottom: "10px" }}>
                    <div style={{ fontSize: "13.5px", fontWeight: "600", color: "#fff", textTransform: "capitalize", marginBottom: "4px" }}>
                      {skill}
                    </div>
                    <ul style={{ paddingLeft: "20px", margin: 0, color: "var(--text-muted)", fontSize: "12.5px" }}>
                      {resources.map((res, rIdx) => (
                        <li key={rIdx} style={{ marginBottom: "2px" }}>{res}</li>
                      ))}
                    </ul>
                  </div>
                );
              })
            ) : (
              <p className="empty-state-text">No resources required. You have all matching skills!</p>
            )}
          </div>
        </div>

        {/* Bottom Actions */}
        <div style={{ display: "flex", gap: "12px", justifyContent: "flex-end" }}>
          <button className="btn-secondary" style={{ width: "auto", marginTop: 0 }} onClick={handleLogout}>
            Sign Out
          </button>
          <button className="btn-primary" style={{ width: "auto" }} onClick={handleUploadNew}>
            Analyze Another Resume
          </button>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;

import { useNavigate } from "react-router-dom";
import { useState } from "react";

function UploadResume() {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [role, setRole] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [error, setError] = useState("");

  const loadingSteps = [
    "Uploading Resume...",
    "Extracting Resume Text...",
    "Detecting Skills...",
    "Generating Roadmap..."
  ];

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      
      // Simple file type validation
      if (selectedFile.type !== "application/pdf" && !selectedFile.name.toLowerCase().endsWith(".pdf")) {
        setError("Invalid file type: Only PDF resume documents are supported.");
        setFile(null);
        return;
      }
      
      setError("");
      setFile(selectedFile);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // User-friendly upload validations
    if (!file) {
      setError("Resume upload validation failed: No PDF resume file is selected. Please choose a file.");
      return;
    }

    if (!role) {
      setError("Resume upload validation failed: No job role is selected. Please select a target role.");
      return;
    }

    setLoading(true);
    setLoadingStep(0);

    // Simulate progress loading steps during API request
    const interval = setInterval(() => {
      setLoadingStep((prev) => (prev < 3 ? prev + 1 : prev));
    }, 1200);

    try {
      const formData = new FormData();
      formData.append("resume", file);
      formData.append("role", role);

      const response = await fetch("http://localhost:5000/upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to analyze resume.");
      }

      clearInterval(interval);
      setLoading(false);
      
      // Redirect to Dashboard with parsed data
      navigate("/dashboard", {
        state: {
          detectedSkills: data.detectedSkills,
          missingSkills: data.missingSkills,
          learningRoadmap: data.learningRoadmap,
          role: data.role,
          matchPercentage: data.matchPercentage,
          resumePreview: data.resumePreview
        }
      });

    } catch (err) {
      clearInterval(interval);
      console.error(err);
      setError(err.message || "Unable to connect to the analysis server.");
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("userEmail");
    navigate("/");
  };

  return (
    <div style={{ width: "100%", maxWidth: "480px" }}>
      {/* Navbar segment */}
      <div className="student-navbar">
        <div className="brand">
          <div className="brand-dot"></div>
          SkillSync
        </div>
        <span className="nav-link" onClick={handleLogout}>Logout</span>
      </div>

      <div className="glass-container">
        <h2 className="page-title">Upload Resume</h2>
        <p className="page-subtitle">Select your resume PDF and target job role for analysis.</p>

        {error && <div className="alert alert-error">{error}</div>}

        {loading ? (
          <div className="spinner-container">
            <div className="spinner"></div>
            <p className="spinner-text">{loadingSteps[loadingStep]}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="file-input">Resume PDF File</label>
              <input
                id="file-input"
                type="file"
                accept=".pdf"
                onChange={handleFileChange}
                style={{ padding: "8px 12px" }}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="role-select">Target Role</label>
              <select
                id="role-select"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                <option value="">-- Select Target Role --</option>
                <option value="Frontend Developer">Frontend Developer</option>
                <option value="Backend Developer">Backend Developer</option>
                <option value="Data Analyst">Data Analyst</option>
                <option value="Full Stack Developer">Full Stack Developer</option>
                <option value="UI/UX Designer">UI/UX Designer</option>
                <option value="Android Developer">Android Developer</option>
                <option value="Machine Learning Engineer">Machine Learning Engineer</option>
                <option value="Data Scientist">Data Scientist</option>
                <option value="Cybersecurity Analyst">Cybersecurity Analyst</option>
                <option value="Cloud Engineer">Cloud Engineer</option>
                <option value="Software Engineer">Software Engineer</option>
                <option value="QA/Test Engineer">QA/Test Engineer</option>
                <option value="DevOps Engineer">DevOps Engineer</option>
                <option value="Java Developer">Java Developer</option>
                <option value="Python Developer">Python Developer</option>
              </select>
            </div>

            <button type="submit" className="btn-primary" style={{ marginTop: "10px" }} disabled={!file || !role}>
              Analyze Resume
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default UploadResume;
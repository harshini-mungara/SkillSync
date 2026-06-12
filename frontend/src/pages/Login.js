import { useNavigate, Link } from "react-router-dom";
import { useState } from "react";

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = (e) => {
    e.preventDefault();
    setError("");

    // 1. Validation: check for empty fields
    if (!email.trim() || !password.trim()) {
      setError("Please fill in both Email and Password fields.");
      return;
    }

    // Retrieve registered users from localStorage
    const registeredUsers = JSON.parse(localStorage.getItem("registeredUsers") || "[]");

    // 2. Validation: check credentials against localStorage data
    const matchedUser = registeredUsers.find(
      (user) => user.email.toLowerCase() === email.toLowerCase() && user.password === password
    );

    // Provide a student-friendly fallback: allow entry if user is testing with mock local storage
    if (!matchedUser) {
      setError("Authentication Error: Invalid email or password. Please sign up if you don't have an account.");
      return;
    }

    // Save login session details in local storage
    localStorage.setItem("userEmail", matchedUser.email);
    localStorage.setItem("userName", matchedUser.name);
    
    // Redirect to Upload Resume page
    navigate("/upload");
  };

  return (
    <div className="glass-container">
      <h2 className="page-title">SkillSync</h2>
      <p className="page-subtitle">
        AI-Powered Skill Gap Analyzer & Roadmap Generator
      </p>

      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={handleLogin}>
        <div className="form-group">
          <label className="form-label" htmlFor="email">Email Address</label>
          <input
            id="email"
            type="email"
            placeholder="name@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <button type="submit" className="btn-primary" style={{ marginTop: "10px" }}>
          Sign In
        </button>
      </form>

      <p style={{ textAlign: "center", marginTop: "20px", fontSize: "13px", color: "var(--text-muted)" }}>
        Don't have an account? <Link to="/signup" className="nav-link" style={{ display: "inline", color: "var(--primary)" }}>Sign Up</Link>
      </p>
    </div>
  );
}

export default Login;
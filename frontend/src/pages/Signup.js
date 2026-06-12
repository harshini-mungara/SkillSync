import { useNavigate, Link } from "react-router-dom";
import { useState } from "react";

function Signup() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSignup = (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    // 1. Validation: Check for empty fields
    if (!name.trim() || !email.trim() || !password.trim() || !confirmPassword.trim()) {
      setError("Validation Error: All fields are required.");
      return;
    }

    // 2. Validation: Check for email format
    if (!email.includes("@") || !email.includes(".")) {
      setError("Validation Error: Please enter a valid email address.");
      return;
    }

    // 3. Validation: Password mismatch
    if (password !== confirmPassword) {
      setError("Validation Error: Passwords do not match.");
      return;
    }

    // 4. Validation: Password length (simple student metric)
    if (password.length < 6) {
      setError("Validation Error: Password must be at least 6 characters long.");
      return;
    }

    // Retrieve existing registered users list from localStorage
    const existingUsers = JSON.parse(localStorage.getItem("registeredUsers") || "[]");

    // Check if user email is already registered
    const userExists = existingUsers.some(u => u.email.toLowerCase() === email.toLowerCase());
    if (userExists) {
      setError("Registration Error: Email is already registered.");
      return;
    }

    // Save the new user details
    const newUser = { name, email: email.toLowerCase(), password };
    existingUsers.push(newUser);
    localStorage.setItem("registeredUsers", JSON.stringify(existingUsers));

    setSuccess("Account created successfully! Redirecting to login...");
    
    // Redirect to login page after 1.5 seconds
    setTimeout(() => {
      navigate("/");
    }, 1500);
  };

  return (
    <div className="glass-container">
      <h2 className="page-title">Create Account</h2>
      <p className="page-subtitle">Join SkillSync to start analyzing your skills gaps.</p>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <form onSubmit={handleSignup}>
        <div className="form-group">
          <label className="form-label" htmlFor="name">Full Name</label>
          <input
            id="name"
            type="text"
            placeholder="John Doe"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="email">Email Address</label>
          <input
            id="email"
            type="email"
            placeholder="john@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            placeholder="At least 6 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="confirm-password">Confirm Password</label>
          <input
            id="confirm-password"
            type="password"
            placeholder="Re-enter password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
        </div>

        <button type="submit" className="btn-primary" style={{ marginTop: "10px" }}>
          Register
        </button>
      </form>

      <p style={{ textAlign: "center", marginTop: "20px", fontSize: "13px", color: "var(--text-muted)" }}>
        Already have an account? <Link to="/" className="nav-link" style={{ display: "inline", color: "var(--primary)" }}>Sign In</Link>
      </p>
    </div>
  );
}

export default Signup;

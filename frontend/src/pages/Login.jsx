
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API from "../services/api";

export default function Login() {
  const [role, setRole] = useState("student");
  const [rollNumber, setRollNumber] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();
  const { login } = useAuth();

  async function handleSubmit(e) {
    e.preventDefault();

    if (role === "student" && !rollNumber.trim()) {
      setError("Please enter your roll number.");
      return;
    }

    if (role === "admin" && !username.trim()) {
      setError("Please enter your admin username.");
      return;
    }

    if (!password) {
      setError("Please enter your password.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await API.post("/auth/login", {
        role,
        rollNumber: rollNumber.trim(),
        username: username.trim(),
        password
      });

      const { token, user } = response.data;

      login(user, token);

      navigate(
        user.role === "admin" ? "/admin" : "/dashboard",
        { replace: true }
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to login. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={styles.container}>
      <form onSubmit={handleSubmit} style={styles.form}>
        <h1>SPMS Login</h1>

        <p>Student Performance Management System</p>

        <label>User Type</label>

        <select
          value={role}
          onChange={(e) => {
            setRole(e.target.value);
            setError("");
          }}
          style={styles.input}
        >
          <option value="student">Student</option>
          <option value="admin">Administrator</option>
        </select>

        {role === "student" ? (
          <>
            <label htmlFor="rollNumber">Roll Number</label>

            <input
              id="rollNumber"
              type="text"
              value={rollNumber}
              onChange={(e) => setRollNumber(e.target.value)}
              placeholder="Enter your roll number"
              style={styles.input}
              required
            />
          </>
        ) : (
          <>
            <label htmlFor="username">Admin Username</label>

            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter admin username"
              style={styles.input}
              required
            />
          </>
        )}

        <label htmlFor="password">Password</label>

        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter your password"
          style={styles.input}
          required
        />

        {error && <p style={styles.error}>{error}</p>}

        <button
          type="submit"
          disabled={loading}
          style={styles.button}
        >
          {loading ? "Signing in..." : "Login"}
        </button>

        <p style={{ marginTop: "18px" }}>
          Return to the <Link to="/">home page</Link>
        </p>
      </form>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "80vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "24px",
    background: "#f8fafc"
  },
  form: {
    width: "100%",
    maxWidth: "400px",
    padding: "32px",
    background: "#fff",
    border: "1px solid #ddd",
    borderRadius: "12px"
  },
  input: {
    display: "block",
    width: "100%",
    padding: "12px",
    margin: "8px 0 18px",
    boxSizing: "border-box",
    border: "1px solid #cbd5e1",
    borderRadius: "6px"
  },
  button: {
    width: "100%",
    padding: "12px",
    background: "#2563eb",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer"
  },
  error: {
    color: "#dc2626",
    fontSize: "14px"
  }
};

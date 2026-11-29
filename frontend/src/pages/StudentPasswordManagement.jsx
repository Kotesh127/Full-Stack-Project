
import React, { useEffect, useState } from "react";
import API from "../services/api";

export default function StudentPasswordManagement() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const response = await API.get("/students");
      setStudents(response.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load students.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const filteredStudents = students.filter((student) => {
    const query = search.toLowerCase();

    return (
      student.name?.toLowerCase().includes(query) ||
      student.rollNumber?.toLowerCase().includes(query)
    );
  });

  const configuredCount = students.filter(
    (student) => student.hasPassword
  ).length;

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setSaving(true);

      await API.put(
        `/auth/students/${selectedStudent._id}/password`,
        { password }
      );

      setMessage(
        `Password successfully configured for ${selectedStudent.rollNumber}.`
      );

      setSelectedStudent(null);
      setPassword("");
      setConfirmPassword("");

      await fetchStudents();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update password."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <main style={styles.main}>
      <h2>Student Password Management</h2>
      <p style={styles.subtitle}>
        Configure and reset student login passwords.
      </p>

      <div style={styles.stats}>
        <div style={styles.card}>
          <h3>{students.length}</h3>
          <p>Total Students</p>
        </div>

        <div style={styles.card}>
          <h3>{configuredCount}</h3>
          <p>Passwords Configured</p>
        </div>

        <div style={styles.card}>
          <h3>{students.length - configuredCount}</h3>
          <p>Pending Setup</p>
        </div>
      </div>

      {message && <p style={styles.success}>{message}</p>}
      {error && <p style={styles.error}>{error}</p>}

      <input
        style={styles.search}
        placeholder="Search by student name or roll number..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {loading ? (
        <p>Loading students...</p>
      ) : (
        <div style={styles.tableWrapper}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Roll Number</th>
                <th style={styles.th}>Student Name</th>
                <th style={styles.th}>Password Status</th>
                <th style={styles.th}>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredStudents.map((student) => (
                <tr key={student._id}>
                  <td style={styles.td}>{student.rollNumber}</td>
                  <td style={styles.td}>
                    {student.nameProvided === false
                      ? "Name not provided"
                      : student.name}
                  </td>
                  <td style={styles.td}>
                    <span
                      style={{
                        ...styles.badge,
                        background: student.hasPassword
                          ? "#dcfce7"
                          : "#fef3c7",
                        color: student.hasPassword
                          ? "#166534"
                          : "#92400e"
                      }}
                    >
                      {student.hasPassword ? "Configured" : "Pending"}
                    </span>
                  </td>
                  <td style={styles.td}>
                    <button
                      style={styles.button}
                      onClick={() => {
                        setSelectedStudent(student);
                        setPassword("");
                        setConfirmPassword("");
                        setError("");
                        setMessage("");
                      }}
                    >
                      {student.hasPassword ? "Reset Password" : "Set Password"}
                    </button>
                  </td>
                </tr>
              ))}

              {filteredStudents.length === 0 && (
                <tr>
                  <td colSpan="4" style={styles.td}>
                    No students found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {selectedStudent && (
        <div style={styles.overlay}>
          <form onSubmit={handlePasswordSave} style={styles.modal}>
            <h3>
              Set Password
            </h3>

            <p>
              {selectedStudent.name} ({selectedStudent.rollNumber})
            </p>

            <label>New Password</label>
            <input
              type="password"
              style={styles.field}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              required
            />

            <label>Confirm Password</label>
            <input
              type="password"
              style={styles.field}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              minLength={8}
              required
            />

            <div style={styles.actions}>
              <button
                type="button"
                style={styles.cancel}
                onClick={() => setSelectedStudent(null)}
              >
                Cancel
              </button>

              <button
                type="submit"
                style={styles.button}
                disabled={saving}
              >
                {saving ? "Saving..." : "Save Password"}
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}

const styles = {
  main: {
    flex: 1,
    padding: "24px",
    background: "#f8fafc",
    minHeight: "100vh"
  },
  subtitle: { color: "#64748b" },
  stats: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
    gap: "16px",
    margin: "22px 0"
  },
  card: {
    background: "#fff",
    padding: "18px",
    borderRadius: "10px",
    border: "1px solid #e2e8f0"
  },
  search: {
    width: "100%",
    maxWidth: "450px",
    padding: "12px",
    marginBottom: "18px",
    border: "1px solid #cbd5e1",
    borderRadius: "6px",
    boxSizing: "border-box"
  },
  tableWrapper: { overflowX: "auto", background: "#fff" },
  table: { width: "100%", borderCollapse: "collapse", minWidth: "650px" },
  th: {
    padding: "13px",
    textAlign: "left",
    background: "#e2e8f0"
  },
  td: {
    padding: "13px",
    borderBottom: "1px solid #e2e8f0"
  },
  badge: {
    padding: "5px 9px",
    borderRadius: "5px",
    fontSize: "12px",
    fontWeight: "bold"
  },
  button: {
    padding: "9px 13px",
    background: "#2563eb",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer"
  },
  cancel: {
    padding: "9px 13px",
    background: "#e2e8f0",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer"
  },
  success: { color: "#15803d" },
  error: { color: "#dc2626" },
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(15,23,42,0.5)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "20px",
    zIndex: 1000
  },
  modal: {
    width: "100%",
    maxWidth: "420px",
    background: "#fff",
    padding: "25px",
    borderRadius: "12px",
    display: "flex",
    flexDirection: "column",
    gap: "12px"
  },
  field: {
    padding: "11px",
    border: "1px solid #cbd5e1",
    borderRadius: "6px"
  },
  actions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "10px",
    marginTop: "10px"
  }
};

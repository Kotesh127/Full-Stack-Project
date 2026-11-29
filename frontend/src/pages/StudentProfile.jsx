
import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function StudentProfile() {
  const { user } = useAuth();

  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (user?.role !== "student" || !user?.id) {
      setLoading(false);
      return;
    }

    const fetchStudent = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await API.get(`/students/${user.id}`);

        setStudent(response.data.data || null);
      } catch (err) {
        console.error("Student profile error:", err);

        setError(
          err.response?.data?.message ||
          "Failed to retrieve student profile."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchStudent();
  }, [user]);

  if (user?.role === "admin") {
    return <Navigate to="/admin" replace />;
  }

  if (!user || user.role !== "student") {
    return <Navigate to="/login" replace />;
  }

  if (!user.id) {
    return <Navigate to="/login" replace />;
  }

  if (loading) {
    return (
      <main style={styles.main}>
        <h2>Student Profile</h2>
        <p>Loading student profile...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main style={styles.main}>
        <h2>Student Profile</h2>
        <p style={styles.error}>{error}</p>
      </main>
    );
  }

  if (!student) {
    return (
      <main style={styles.main}>
        <h2>Student Profile</h2>
        <p>Student information not found.</p>
      </main>
    );
  }

  const profileDetails = [
    ["Full Name", student.nameProvided === false ? "Name not provided" : student.name],
    ["Roll Number", student.rollNumber],
    ["Email", student.email || "Not provided"],
    ["Department", student.department],
    ["Semester", student.semester],
    [
      "CGPA",
      student.cgpa != null ? `${student.cgpa} / 10` : "Not available"
    ],
    ["Academic Status", student.status || "Active"]
  ];

  return (
    <main style={styles.main}>
      <h2>Student Profile</h2>

      <p style={styles.subtitle}>
        Your personal academic information
      </p>

      <section style={styles.card}>
        <div style={styles.profileHeader}>
          <div style={styles.avatar}>
            {(student.name || "S").charAt(0).toUpperCase()}
          </div>

          <div>
            <h3>
              {student.nameProvided === false
                ? "Name not provided"
                : student.name}
            </h3>

            <p style={styles.muted}>
              {student.rollNumber}
            </p>
          </div>
        </div>

        <div style={styles.detailsGrid}>
          {profileDetails.map(([label, value]) => (
            <div key={label} style={styles.detail}>
              <span style={styles.label}>{label}</span>
              <strong style={styles.value}>{value}</strong>
            </div>
          ))}
        </div>
      </section>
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
  subtitle: {
    color: "#64748b",
    marginBottom: "22px"
  },
  card: {
    background: "#fff",
    padding: "25px",
    borderRadius: "12px",
    border: "1px solid #e2e8f0",
    maxWidth: "850px"
  },
  profileHeader: {
    display: "flex",
    alignItems: "center",
    gap: "18px",
    paddingBottom: "22px",
    borderBottom: "1px solid #e2e8f0",
    marginBottom: "22px"
  },
  avatar: {
    width: "65px",
    height: "65px",
    borderRadius: "50%",
    background: "#2563eb",
    color: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "28px",
    fontWeight: "bold"
  },
  muted: {
    color: "#64748b"
  },
  detailsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "22px"
  },
  detail: {
    display: "flex",
    flexDirection: "column",
    gap: "7px"
  },
  label: {
    fontSize: "13px",
    color: "#64748b"
  },
  value: {
    color: "#1e293b",
    overflowWrap: "anywhere"
  },
  error: {
    color: "#dc2626"
  }
};

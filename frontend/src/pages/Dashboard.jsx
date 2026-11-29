
import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import StatCard from "../components/StatCard";
import PerformanceChart from "../components/PerformanceChart";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { user } = useAuth();

  const [student, setStudent] = useState(null);
  const [attendance, setAttendance] = useState(null);
  const [performance, setPerformance] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (user?.role !== "student" || !user?.id || !user?.rollNumber) {
      setLoading(false);
      return;
    }

    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError("");

        const [
          studentResponse,
          attendanceResponse,
          performanceResponse,
          assignmentResponse,
          goalsResponse
        ] = await Promise.all([
          API.get(`/students/${user.id}`),
          API.get(`/attendance/${user.id}`),
          API.get("/students/me/performance"),
          API.get(`/assignments/student/${user.rollNumber}`),
          API.get(`/goals/student/${user.id}`)
        ]);

        setStudent(studentResponse.data.data || null);
        setAttendance(attendanceResponse.data.data || null);
        setPerformance(performanceResponse.data.data || []);
        setAssignments(assignmentResponse.data.data || []);
        setGoals(goalsResponse.data.data || []);
      } catch (err) {
        console.error("Student dashboard error:", err);
        setError(
          err.response?.data?.message ||
          "Unable to load student dashboard."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [user]);

  if (user?.role === "admin") {
    return <Navigate to="/admin" replace />;
  }

  if (!user || user.role !== "student") {
    return <Navigate to="/login" replace />;
  }

  if (!user.id || !user.rollNumber) {
    return (
      <main style={styles.main}>
        <h2>Student Dashboard</h2>
        <p style={styles.error}>Student login information is missing.</p>
      </main>
    );
  }

  if (loading) {
    return (
      <main style={styles.main}>
        <h2>Student Dashboard</h2>
        <p>Loading your academic information...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main style={styles.main}>
        <h2>Student Dashboard</h2>
        <p style={styles.error}>{error}</p>
      </main>
    );
  }

  const submittedCount = assignments.filter(
    (assignment) =>
      assignment.status === "Submitted" ||
      assignment.status === "Late"
  ).length;

  const pendingCount = assignments.filter(
    (assignment) => assignment.status === "Pending"
  ).length;

  const completedGoals = goals.filter(
    (goal) => goal.status === "Completed"
  ).length;

  const averageGoalProgress = goals.length
    ? (
        goals.reduce(
          (sum, goal) => sum + Number(goal.progress || 0),
          0
        ) / goals.length
      ).toFixed(1)
    : "0";

  const averageMarks = performance.length
    ? (
        performance.reduce(
          (sum, record) => sum + Number(record.totalMarks || 0),
          0
        ) / performance.length
      ).toFixed(1)
    : "N/A";

  return (
    <main style={styles.main}>
      <h2>Student Dashboard</h2>
      <p style={styles.subtitle}>
        Welcome, {student?.name || user.name}
      </p>

      <div style={styles.statsGrid}>
        <StatCard title="CGPA" value={student?.cgpa ?? "N/A"} change="Out of 10" />
        <StatCard
          title="Attendance"
          value={
            attendance?.attendancePercentage != null
              ? `${Number(attendance.attendancePercentage).toFixed(1)}%`
              : "N/A"
          }
          change="Overall attendance"
        />
        <StatCard
          title="Assignments Submitted"
          value={submittedCount}
          change={`${pendingCount} pending`}
        />
        <StatCard
          title="Subjects"
          value={performance.length}
          change={`Average marks: ${averageMarks}`}
        />
        <StatCard title="Total Goals" value={goals.length} change="Academic goals" />
        <StatCard title="Completed Goals" value={completedGoals} change="Completed goals" />
        <StatCard
          title="Average Goal Progress"
          value={`${averageGoalProgress}%`}
          change="Across all goals"
        />
      </div>

      <section style={styles.section}>
        <h3>Attendance Overview</h3>
        {attendance ? (
          <div style={styles.attendanceGrid}>
            <div>
              <strong>{attendance.totalClasses ?? 0}</strong>
              <p>Total Classes</p>
            </div>
            <div>
              <strong>{attendance.classesAttended ?? 0}</strong>
              <p>Classes Attended</p>
            </div>
            <div>
              <strong>{attendance.classesAbsent ?? 0}</strong>
              <p>Classes Absent</p>
            </div>
          </div>
        ) : (
          <p>No attendance information available.</p>
        )}
      </section>

      <section style={styles.section}>
        <PerformanceChart data={performance} />
      </section>
    </main>
  );
}

const styles = {
  main: {
    flex: 1,
    padding: "24px",
    backgroundColor: "#f8fafc",
    overflowY: "auto",
    minHeight: "100vh"
  },
  subtitle: {
    color: "#64748b",
    marginBottom: "24px"
  },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "18px"
  },
  section: {
    background: "#fff",
    padding: "22px",
    borderRadius: "10px",
    border: "1px solid #e2e8f0",
    marginTop: "24px"
  },
  attendanceGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))",
    gap: "20px"
  },
  error: {
    color: "#dc2626"
  }
};

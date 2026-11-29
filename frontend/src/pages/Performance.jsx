
import React, { useEffect, useMemo, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";

import API from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Performance() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [students, setStudents] = useState([]);
  const [records, setRecords] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPerformance = async () => {
      try {
        setLoading(true);
        setError("");

        if (isAdmin) {
          const [studentResponse, detailResponse] =
            await Promise.all([
              API.get("/students/performance"),
              API.get("/students/performance/details")
            ]);

          setStudents(studentResponse.data.data || []);
          setRecords(detailResponse.data.data || []);
        } else {
          const response = await API.get("/students/me/performance");
          setRecords(response.data.data || []);
        }
      } catch (err) {
        console.error("Performance fetch error:", err);

        setError(
          err.response?.data?.message ||
          "Unable to load performance information."
        );
      } finally {
        setLoading(false);
      }
    };

    if (user) fetchPerformance();
  }, [user, isAdmin]);

  const filteredRecords = useMemo(() => {
    const query = search.toLowerCase();

    return records.filter((record) => {
      return (
        record.subject?.toLowerCase().includes(query) ||
        record.studentName?.toLowerCase().includes(query) ||
        record.rollNumber?.toLowerCase().includes(query)
      );
    });
  }, [records, search]);

  const averageMarks = records.length
    ? (
        records.reduce(
          (sum, record) => sum + Number(record.totalMarks || 0),
          0
        ) / records.length
      ).toFixed(2)
    : "N/A";

  const averageCGPA = useMemo(() => {
    const valid = students
      .map((student) => Number(student.cgpa))
      .filter((value) => Number.isFinite(value) && value >= 0 && value <= 10);

    return valid.length
      ? (valid.reduce((sum, value) => sum + value, 0) / valid.length).toFixed(2)
      : "N/A";
  }, [students]);

  const atRiskCount = students.filter(
    (student) =>
      student.cgpa != null &&
      Number.isFinite(Number(student.cgpa)) &&
      Number(student.cgpa) < 6
  ).length;

  const subjectChartData = useMemo(() => {
    const grouped = {};

    records.forEach((record) => {
      if (!grouped[record.subject]) {
        grouped[record.subject] = {
          subject: record.subject,
          total: 0,
          count: 0
        };
      }

      grouped[record.subject].total += Number(record.totalMarks || 0);
      grouped[record.subject].count += 1;
    });

    return Object.values(grouped).map((item) => ({
      subject: item.subject,
      average: Number((item.total / item.count).toFixed(2))
    }));
  }, [records]);

  const studentChartData = students
    .filter((student) => student.cgpa != null)
    .map((student) => ({
      name: student.rollNumber,
      cgpa: Number(student.cgpa)
    }));

  if (loading) {
    return (
      <main style={styles.main}>
        <h2>Performance Overview</h2>
        <p>Loading performance data...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main style={styles.main}>
        <h2>Performance Overview</h2>
        <p style={styles.error}>{error}</p>
        <button
          style={styles.button}
          onClick={() => window.location.reload()}
        >
          Retry
        </button>
      </main>
    );
  }

  return (
    <main style={styles.main}>
      <h2>{isAdmin ? "Department Performance" : "My Performance"}</h2>

      <p style={styles.subtitle}>
        {isAdmin
          ? "Department-wide academic performance overview."
          : "Your subject-wise academic results and marks."}
      </p>

      <div style={styles.statsGrid}>
        {isAdmin ? (
          <>
            <Stat
              title="Total Students"
              value={students.length}
            />
            <Stat
              title="Average CGPA"
              value={averageCGPA}
            />
            <Stat
              title="Students At Risk"
              value={atRiskCount}
            />
            <Stat
              title="Performance Records"
              value={records.length}
            />
          </>
        ) : (
          <>
            <Stat
              title="Subjects"
              value={records.length}
            />
            <Stat
              title="Average Marks"
              value={averageMarks}
            />
            <Stat
              title="Highest Marks"
              value={
                records.length
                  ? Math.max(...records.map((r) => Number(r.totalMarks || 0)))
                  : "N/A"
              }
            />
            <Stat
              title="CGPA"
              value={user?.cgpa ?? "N/A"}
            />
          </>
        )}
      </div>

      {isAdmin && (
        <section style={styles.section}>
          <h3>Student CGPA Overview</h3>

          {studentChartData.length ? (
            <div style={styles.chart}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={studentChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis domain={[0, 10]} />
                  <Tooltip />
                  <Bar
                    dataKey="cgpa"
                    name="CGPA"
                    fill="#2563eb"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p>No CGPA data available.</p>
          )}
        </section>
      )}

      <section style={styles.section}>
        <h3>Subject-wise Average Marks</h3>

        {subjectChartData.length ? (
          <div style={styles.chart}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="subject"
                  angle={-15}
                  textAnchor="end"
                  interval={0}
                  height={65}
                />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Bar
                  dataKey="average"
                  name="Average Marks"
                  fill="#16a34a"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p>No subject performance data available.</p>
        )}
      </section>

      <section style={styles.section}>
        <h3>{isAdmin ? "Detailed Student Results" : "My Subject Results"}</h3>

        <input
          style={styles.search}
          placeholder="Search by subject, name or roll number..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div style={{ overflowX: "auto" }}>
          <table style={styles.table}>
            <thead>
              <tr>
                {isAdmin && <th style={styles.th}>Roll Number</th>}
                {isAdmin && <th style={styles.th}>Student Name</th>}
                <th style={styles.th}>Subject</th>
                <th style={styles.th}>Internal</th>
                <th style={styles.th}>External</th>
                <th style={styles.th}>Total Marks</th>
                <th style={styles.th}>Grade</th>
              </tr>
            </thead>

            <tbody>
              {filteredRecords.map((record) => (
                <tr key={record._id}>
                  {isAdmin && (
                    <td style={styles.td}>{record.rollNumber}</td>
                  )}
                  {isAdmin && (
                    <td style={styles.td}>
                      {record.studentName || "Name not provided"}
                    </td>
                  )}
                  <td style={styles.td}>{record.subject}</td>
                  <td style={styles.td}>{record.internalMarks ?? "N/A"}</td>
                  <td style={styles.td}>{record.externalMarks ?? "N/A"}</td>
                  <td style={styles.td}>{record.totalMarks ?? "N/A"}</td>
                  <td style={styles.td}>{record.grade || "N/A"}</td>
                </tr>
              ))}

              {filteredRecords.length === 0 && (
                <tr>
                  <td
                    colSpan={isAdmin ? 7 : 5}
                    style={styles.td}
                  >
                    No performance records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

function Stat({ title, value }) {
  return (
    <div style={styles.statCard}>
      <p style={styles.statTitle}>{title}</p>
      <h2 style={styles.statValue}>{value}</h2>
    </div>
  );
}

const styles = {
  main: {
    padding: "24px",
    background: "#f8fafc",
    minHeight: "100vh",
    color: "#1e293b"
  },
  subtitle: {
    color: "#64748b",
    marginBottom: "24px"
  },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: "16px"
  },
  statCard: {
    background: "#fff",
    padding: "20px",
    borderRadius: "10px",
    border: "1px solid #e2e8f0"
  },
  statTitle: {
    color: "#64748b",
    fontSize: "14px"
  },
  statValue: {
    fontSize: "26px",
    margin: "8px 0"
  },
  section: {
    background: "#fff",
    padding: "22px",
    borderRadius: "10px",
    border: "1px solid #e2e8f0",
    marginTop: "24px"
  },
  chart: {
    width: "100%",
    height: "320px"
  },
  search: {
    width: "100%",
    maxWidth: "400px",
    padding: "11px",
    margin: "12px 0 20px",
    border: "1px solid #cbd5e1",
    borderRadius: "6px",
    boxSizing: "border-box"
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    minWidth: "600px"
  },
  th: {
    padding: "13px",
    textAlign: "left",
    background: "#f1f5f9"
  },
  td: {
    padding: "13px",
    borderBottom: "1px solid #e2e8f0"
  },
  button: {
    padding: "10px 16px",
    background: "#2563eb",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer"
  },
  error: {
    color: "#dc2626"
  }
};

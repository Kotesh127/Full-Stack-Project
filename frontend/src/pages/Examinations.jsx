
import React, { useEffect, useMemo, useState } from "react";
import API from "../services/api";

const initialForm = {
  title: "",
  subject: "",
  examType: "Internal",
  examDate: "",
  startTime: "09:00",
  duration: "90",
  totalMarks: "100",
  passingMarks: "35",
  room: ""
};

export default function Examinations() {
  const [examinations, setExaminations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [form, setForm] = useState(initialForm);

  const fetchExaminations = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/examinations");
      setExaminations(response.data.data || []);
    } catch (err) {
      console.error("Examination error:", err);
      setError(
        err.response?.data?.message ||
        "Unable to load examinations."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExaminations();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const totalMarks = Number(form.totalMarks);
    const passingMarks = Number(form.passingMarks);
    const duration = Number(form.duration);

    if (
      totalMarks <= 0 ||
      passingMarks < 0 ||
      passingMarks > totalMarks ||
      duration <= 0
    ) {
      setError(
        "Check the marks and duration. Passing marks cannot exceed total marks."
      );
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const response = await API.post("/examinations", {
        ...form,
        duration,
        totalMarks,
        passingMarks
      });

      setExaminations((previous) => [
        response.data.data,
        ...previous
      ]);

      setForm(initialForm);
      setShowForm(false);
      setMessage("Examination scheduled successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to schedule examination."
      );
    } finally {
      setSaving(false);
    }
  };

  // Examination statistics
  const upcomingCount = examinations.filter(
    (exam) => exam.status === "Upcoming"
  ).length;

  const ongoingCount = examinations.filter(
    (exam) => exam.status === "Ongoing"
  ).length;

  const completedCount = examinations.filter(
    (exam) => exam.status === "Completed"
  ).length;

  // Search and status filtering
  const filteredExaminations = useMemo(() => {
    const value = search.trim().toLowerCase();

    return examinations.filter((exam) => {
      const matchesSearch =
        !value ||
        [exam.title, exam.subject, exam.examType]
          .some((field) =>
            String(field || "").toLowerCase().includes(value)
          );

      const matchesStatus =
        statusFilter === "All" ||
        exam.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [examinations, search, statusFilter]);

  const formatDate = (date) => {
    if (!date) return "Not scheduled";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Invalid date";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "UTC"
    });
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case "Completed":
        return {
          background: "#dcfce7",
          color: "#15803d"
        };
      case "Ongoing":
        return {
          background: "#dbeafe",
          color: "#1d4ed8"
        };
      case "Upcoming":
        return {
          background: "#fef3c7",
          color: "#b45309"
        };
      default:
        return {
          background: "#f1f5f9",
          color: "#475569"
        };
    }
  };

  const styles = {
    page: {
      padding: "30px",
      fontFamily: "Arial, sans-serif",
      color: "#1e293b"
    },
    subtitle: {
      color: "#64748b",
      marginBottom: "25px"
    },
    cards: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
      gap: "18px",
      marginBottom: "25px"
    },
    card: {
      padding: "22px",
      border: "1px solid #e2e8f0",
      borderRadius: "10px",
      background: "#fff"
    },
    cardTitle: {
      color: "#64748b",
      fontSize: "14px",
      marginBottom: "10px"
    },
    cardValue: {
      fontSize: "28px",
      fontWeight: "bold",
      margin: 0
    },
    section: {
      padding: "22px",
      border: "1px solid #e2e8f0",
      borderRadius: "10px",
      background: "#fff",
      marginBottom: "25px",
      overflowX: "auto"
    },
    button: {
      padding: "10px 16px",
      background: "#2563eb",
      color: "#fff",
      border: "none",
      borderRadius: "6px",
      cursor: "pointer"
    },
    secondaryButton: {
      padding: "10px 16px",
      background: "#e2e8f0",
      color: "#334155",
      border: "none",
      borderRadius: "6px",
      cursor: "pointer"
    },
    input: {
      width: "100%",
      boxSizing: "border-box",
      padding: "11px",
      marginTop: "6px",
      border: "1px solid #cbd5e1",
      borderRadius: "6px",
      fontSize: "14px"
    },
    label: {
      display: "block",
      fontSize: "14px",
      fontWeight: "600",
      marginBottom: "15px"
    },
    formGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
      gap: "12px"
    },
    table: {
      width: "100%",
      minWidth: "950px",
      borderCollapse: "collapse"
    },
    th: {
      textAlign: "left",
      padding: "14px",
      background: "#f1f5f9",
      fontSize: "13px",
      whiteSpace: "nowrap"
    },
    td: {
      padding: "14px",
      borderBottom: "1px solid #e2e8f0",
      fontSize: "14px",
      whiteSpace: "nowrap"
    },
    badge: {
      display: "inline-block",
      padding: "5px 10px",
      borderRadius: "5px",
      fontWeight: "bold",
      fontSize: "12px"
    }
  };

  if (loading) {
    return (
      <div style={styles.page}>
        <h1>Examinations</h1>
        <p>Loading examination schedules...</p>
      </div>
    );
  }

  if (error && examinations.length === 0) {
    return (
      <div style={styles.page}>
        <h1>Examinations</h1>
        <p style={{ color: "#dc2626" }}>{error}</p>
        <button style={styles.button} onClick={fetchExaminations}>
          Retry
        </button>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <h1>Examinations</h1>

      <p style={styles.subtitle}>
        Manage examination schedules, timings, marks and venues.
      </p>

      {/* Statistics */}
      <div style={styles.cards}>
        <div style={styles.card}>
          <p style={styles.cardTitle}>Total Examinations</p>
          <h2 style={styles.cardValue}>{examinations.length}</h2>
        </div>

        <div style={styles.card}>
          <p style={styles.cardTitle}>Upcoming Examinations</p>
          <h2 style={styles.cardValue}>{upcomingCount}</h2>
        </div>

        <div style={styles.card}>
          <p style={styles.cardTitle}>Ongoing Examinations</p>
          <h2 style={styles.cardValue}>{ongoingCount}</h2>
        </div>

        <div style={styles.card}>
          <p style={styles.cardTitle}>Completed Examinations</p>
          <h2 style={styles.cardValue}>{completedCount}</h2>
        </div>
      </div>

      {/* Page Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "12px",
          flexWrap: "wrap",
          marginBottom: "20px"
        }}
      >
        <h2>Examination Schedule</h2>

        <button
          style={styles.button}
          onClick={() => {
            setShowForm((previous) => !previous);
            setError("");
            setMessage("");
          }}
        >
          {showForm ? "Cancel" : "+ Add Examination"}
        </button>
      </div>

      {message && (
        <p style={{ color: "#15803d" }}>{message}</p>
      )}

      {error && (
        <p style={{ color: "#dc2626" }}>{error}</p>
      )}

      {/* Add Examination Form */}
      {showForm && (
        <section style={styles.section}>
          <h2>Schedule an Examination</h2>

          <form onSubmit={handleSubmit}>
            <div style={styles.formGrid}>
              <label style={styles.label}>
                Examination Title
                <input
                  style={styles.input}
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  required
                />
              </label>

              <label style={styles.label}>
                Subject
                <input
                  style={styles.input}
                  name="subject"
                  value={form.subject}
                  onChange={handleChange}
                  required
                />
              </label>

              <label style={styles.label}>
                Examination Type
                <select
                  style={styles.input}
                  name="examType"
                  value={form.examType}
                  onChange={handleChange}
                >
                  <option value="Internal">Internal</option>
                  <option value="External">External</option>
                  <option value="Practical">Practical</option>
                  <option value="Semester">Semester</option>
                </select>
              </label>

              <label style={styles.label}>
                Examination Date
                <input
                  style={styles.input}
                  type="date"
                  name="examDate"
                  value={form.examDate}
                  onChange={handleChange}
                  required
                />
              </label>

              <label style={styles.label}>
                Start Time
                <input
                  style={styles.input}
                  type="time"
                  name="startTime"
                  value={form.startTime}
                  onChange={handleChange}
                  required
                />
              </label>

              <label style={styles.label}>
                Duration (minutes)
                <input
                  style={styles.input}
                  type="number"
                  name="duration"
                  value={form.duration}
                  onChange={handleChange}
                  min="1"
                  required
                />
              </label>

              <label style={styles.label}>
                Total Marks
                <input
                  style={styles.input}
                  type="number"
                  name="totalMarks"
                  value={form.totalMarks}
                  onChange={handleChange}
                  min="1"
                  required
                />
              </label>

              <label style={styles.label}>
                Passing Marks
                <input
                  style={styles.input}
                  type="number"
                  name="passingMarks"
                  value={form.passingMarks}
                  onChange={handleChange}
                  min="0"
                  required
                />
              </label>

              <label style={styles.label}>
                Examination Room
                <input
                  style={styles.input}
                  name="room"
                  value={form.room}
                  onChange={handleChange}
                  required
                />
              </label>
            </div>

            <button
              style={{
                ...styles.button,
                opacity: saving ? 0.7 : 1
              }}
              type="submit"
              disabled={saving}
            >
              {saving ? "Saving..." : "Schedule Examination"}
            </button>
          </form>
        </section>
      )}

      {/* Examination Records */}
      <section style={styles.section}>
        <h2>Examination Records</h2>

        <div
          style={{
            display: "flex",
            gap: "12px",
            flexWrap: "wrap",
            marginBottom: "15px"
          }}
        >
          <input
            style={{
              ...styles.input,
              maxWidth: "400px",
              marginTop: 0
            }}
            placeholder="Search by title, subject or exam type..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <select
            style={{
              ...styles.input,
              maxWidth: "200px",
              marginTop: 0
            }}
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Upcoming">Upcoming</option>
            <option value="Ongoing">Ongoing</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        <p style={{ color: "#64748b", fontSize: "14px" }}>
          Showing {filteredExaminations.length} of {examinations.length} examinations
        </p>

        {filteredExaminations.length === 0 ? (
          <p>No matching examinations found.</p>
        ) : (
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Title</th>
                <th style={styles.th}>Subject</th>
                <th style={styles.th}>Type</th>
                <th style={styles.th}>Date</th>
                <th style={styles.th}>Time</th>
                <th style={styles.th}>Duration</th>
                <th style={styles.th}>Total Marks</th>
                <th style={styles.th}>Passing Marks</th>
                <th style={styles.th}>Room</th>
                <th style={styles.th}>Status</th>
              </tr>
            </thead>

            <tbody>
              {filteredExaminations.map((exam) => (
                <tr key={exam._id}>
                  <td style={styles.td}>{exam.title || "N/A"}</td>
                  <td style={styles.td}>{exam.subject || "N/A"}</td>
                  <td style={styles.td}>{exam.examType || "N/A"}</td>
                  <td style={styles.td}>{formatDate(exam.examDate)}</td>
                  <td style={styles.td}>{exam.startTime || "Not assigned"}</td>
                  <td style={styles.td}>
                    {exam.duration ? `${exam.duration} min` : "N/A"}
                  </td>
                  <td style={styles.td}>{exam.totalMarks ?? "N/A"}</td>
                  <td style={styles.td}>{exam.passingMarks ?? "N/A"}</td>
                  <td style={styles.td}>{exam.room || "Not assigned"}</td>
                  <td style={styles.td}>
                    <span
                      style={{
                        ...styles.badge,
                        ...getStatusStyle(exam.status)
                      }}
                    >
                      {exam.status || "Not specified"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}

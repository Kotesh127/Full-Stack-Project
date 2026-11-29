
import React, { useEffect, useState, useCallback } from "react";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";

const initialForm = {
  title: "",
  subject: "",
  description: "",
  assignedDate: new Date().toISOString().slice(0, 10),
  dueDate: "",
  totalMarks: "100"
};

export default function Assignments() {
  const { user } = useAuth();
  const isStudent = user?.role === "student";

  const [assignments, setAssignments] = useState([]);
  const [selected, setSelected] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchAssignments = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = isStudent
        ? await API.get(
            `/assignments/student/${encodeURIComponent(
              user.rollNumber || user.id
            )}`
          )
        : await API.get("/assignments");

      setAssignments(response.data.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load assignments."
      );
    } finally {
      setLoading(false);
    }
  }, [isStudent, user?.id, user?.rollNumber]);

  useEffect(() => {
    fetchAssignments();
  }, [fetchAssignments]);

  const handleCreate = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      setMessage("");

      await API.post("/assignments", {
        ...form,
        totalMarks: Number(form.totalMarks)
      });

      setForm(initialForm);
      setShowForm(false);
      setMessage("Assignment created successfully.");
      await fetchAssignments();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to create assignment."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleSubmitAssignment = async (assignmentId) => {
    try {
      setSaving(true);
      setError("");
      setMessage("");

      await API.post(`/assignments/${assignmentId}/submit`, {
        studentId: user.rollNumber || user.id,
        remarks: "Submitted through student dashboard"
      });

      setMessage("Assignment submitted successfully.");
      await fetchAssignments();
    } catch (err) {
      setError(
        err.response?.data?.message || "Submission failed."
      );
    } finally {
      setSaving(false);
    }
  };

  const fetchSubmissions = async (assignment) => {
    try {
      setSelected(assignment);
      setError("");
      setMessage("");

      const response = await API.get(`/assignments/${assignment._id}`);
      setSubmissions(response.data.data.submissions || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load submissions."
      );
    }
  };

  const handleGrade = async (submission, marks, remarks) => {
    if (
      marks === "" ||
      !Number.isFinite(Number(marks)) ||
      Number(marks) < 0 ||
      Number(marks) > selected.totalMarks
    ) {
      setError(`Enter marks between 0 and ${selected.totalMarks}.`);
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      await API.patch(`/assignments/${selected._id}/grade`, {
        studentId: submission.rollNumber,
        marksObtained: Number(marks),
        remarks
      });

      setMessage(`Marks saved for ${submission.rollNumber}.`);
      await fetchSubmissions(selected);
      await fetchAssignments();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save marks."
      );
    } finally {
      setSaving(false);
    }
  };

  const allSubmissions = assignments.flatMap((assignment) =>
    (assignment.submissions || []).map((submission) => ({
      ...submission,
      assignmentId: assignment._id
    }))
  );

  const stats = isStudent
    ? {
        total: assignments.length,
        pending: assignments.filter((a) => a.status === "Pending").length,
        submitted: assignments.filter((a) => a.status === "Submitted").length,
        late: assignments.filter((a) => a.status === "Late").length
      }
    : {
        total: assignments.length,
        pending: allSubmissions.filter((s) => s.status === "Pending").length,
        submitted: allSubmissions.filter((s) => s.status === "Submitted").length,
        late: allSubmissions.filter((s) => s.status === "Late").length
      };

  const filteredAssignments = assignments.filter((assignment) =>
    `${assignment.title} ${assignment.subject}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const formatDate = (date) =>
    date ? new Date(date).toLocaleDateString("en-IN") : "N/A";

  const styles = {
    page: {
      padding: "30px",
      color: "#1e293b",
      fontFamily: "Arial, sans-serif"
    },
    subtitle: {
      color: "#64748b",
      marginBottom: "24px"
    },
    cards: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))",
      gap: "16px",
      marginBottom: "24px"
    },
    card: {
      background: "#fff",
      padding: "20px",
      border: "1px solid #e2e8f0",
      borderRadius: "10px"
    },
    section: {
      background: "#fff",
      padding: "22px",
      border: "1px solid #e2e8f0",
      borderRadius: "10px",
      marginBottom: "24px",
      overflowX: "auto"
    },
    input: {
      width: "100%",
      boxSizing: "border-box",
      padding: "10px",
      border: "1px solid #cbd5e1",
      borderRadius: "6px",
      marginTop: "6px"
    },
    label: {
      display: "block",
      marginBottom: "14px",
      fontSize: "14px",
      fontWeight: "600"
    },
    button: {
      padding: "10px 15px",
      background: "#2563eb",
      color: "#fff",
      border: "none",
      borderRadius: "6px",
      cursor: "pointer"
    },
    secondaryButton: {
      padding: "9px 14px",
      background: "#e2e8f0",
      color: "#1e293b",
      border: "none",
      borderRadius: "6px",
      cursor: "pointer"
    },
    table: {
      width: "100%",
      minWidth: "850px",
      borderCollapse: "collapse"
    },
    th: {
      background: "#f1f5f9",
      textAlign: "left",
      padding: "13px",
      whiteSpace: "nowrap"
    },
    td: {
      padding: "13px",
      borderBottom: "1px solid #e2e8f0"
    }
  };

  if (loading) {
    return <div style={styles.page}>Loading assignments...</div>;
  }

  return (
    <div style={styles.page}>
      <h1>Assignments</h1>

      <p style={styles.subtitle}>
        {isStudent
          ? "View your assignments and submission progress."
          : "Create assignments, monitor submissions and grade students."}
      </p>

      {error && <p style={{ color: "#dc2626" }}>{error}</p>}
      {message && <p style={{ color: "#15803d" }}>{message}</p>}

      {/* Statistics */}
      <div style={styles.cards}>
        {[
          ["Total Assignments", stats.total],
          ["Pending", stats.pending],
          ["Submitted", stats.submitted],
          ["Late", stats.late]
        ].map(([label, value]) => (
          <div style={styles.card} key={label}>
            <p>{label}</p>
            <h2>{value}</h2>
          </div>
        ))}
      </div>

      {/* Admin assignment creation */}
      {!isStudent && (
        <section style={styles.section}>
          <button
            style={styles.button}
            onClick={() => setShowForm(!showForm)}
          >
            {showForm ? "Close Form" : "+ Create Assignment"}
          </button>

          {showForm && (
            <form onSubmit={handleCreate} style={{ marginTop: "22px" }}>
              <h2>New Assignment</h2>

              <label style={styles.label}>
                Assignment Title
                <input
                  style={styles.input}
                  name="title"
                  value={form.title}
                  onChange={(e) =>
                    setForm({ ...form, title: e.target.value })
                  }
                  required
                />
              </label>

              <label style={styles.label}>
                Subject
                <input
                  style={styles.input}
                  name="subject"
                  value={form.subject}
                  onChange={(e) =>
                    setForm({ ...form, subject: e.target.value })
                  }
                  required
                />
              </label>

              <label style={styles.label}>
                Description
                <textarea
                  style={styles.input}
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                />
              </label>

              <label style={styles.label}>
                Assigned Date
                <input
                  style={styles.input}
                  type="date"
                  value={form.assignedDate}
                  onChange={(e) =>
                    setForm({ ...form, assignedDate: e.target.value })
                  }
                  required
                />
              </label>

              <label style={styles.label}>
                Due Date
                <input
                  style={styles.input}
                  type="date"
                  min={form.assignedDate}
                  value={form.dueDate}
                  onChange={(e) =>
                    setForm({ ...form, dueDate: e.target.value })
                  }
                  required
                />
              </label>

              <label style={styles.label}>
                Total Marks
                <input
                  style={styles.input}
                  type="number"
                  min="1"
                  value={form.totalMarks}
                  onChange={(e) =>
                    setForm({ ...form, totalMarks: e.target.value })
                  }
                  required
                />
              </label>

              <button
                style={styles.button}
                type="submit"
                disabled={saving}
              >
                {saving ? "Creating..." : "Create Assignment"}
              </button>
            </form>
          )}
        </section>
      )}

      {/* Assignment list */}
      <section style={styles.section}>
        <h2>Assignment List</h2>

        <input
          style={{ ...styles.input, maxWidth: "400px", marginBottom: "18px" }}
          placeholder="Search by assignment or subject..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Assignment</th>
              <th style={styles.th}>Subject</th>
              <th style={styles.th}>Due Date</th>
              <th style={styles.th}>Total Marks</th>
              {isStudent && <th style={styles.th}>Marks Obtained</th>}
              <th style={styles.th}>Status</th>
              <th style={styles.th}>Action</th>
            </tr>
          </thead>

          <tbody>
            {filteredAssignments.map((assignment) => (
              <tr key={assignment._id}>
                <td style={styles.td}>{assignment.title}</td>
                <td style={styles.td}>{assignment.subject}</td>
                <td style={styles.td}>{formatDate(assignment.dueDate)}</td>
                <td style={styles.td}>{assignment.totalMarks}</td>

                {isStudent && (
                  <td style={styles.td}>
                    {assignment.marksObtained ?? "Not graded"}
                  </td>
                )}

                <td style={styles.td}>
                  <strong
                    style={{
                      color:
                        assignment.status === "Submitted"
                          ? "#15803d"
                          : assignment.status === "Late"
                            ? "#dc2626"
                            : "#b45309"
                    }}
                  >
                    {assignment.status || "Pending"}
                  </strong>
                </td>

                <td style={styles.td}>
                  {isStudent ? (
                    assignment.status === "Pending" ? (
                      <button
                        style={styles.button}
                        disabled={saving}
                        onClick={() =>
                          handleSubmitAssignment(assignment._id)
                        }
                      >
                        Mark Submitted
                      </button>
                    ) : (
                      "Completed"
                    )
                  ) : (
                    <button
                      style={styles.button}
                      onClick={() => fetchSubmissions(assignment)}
                    >
                      View Submissions
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filteredAssignments.length === 0 && (
          <p>No assignments found.</p>
        )}
      </section>

      {/* Admin grading */}
      {!isStudent && selected && (
        <section style={styles.section}>
          <h2>Student Submissions: {selected.title}</h2>

          <button
            style={styles.secondaryButton}
            onClick={() => {
              setSelected(null);
              setSubmissions([]);
            }}
          >
            Close
          </button>

          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Roll Number</th>
                <th style={styles.th}>Status</th>
                <th style={styles.th}>Submitted Date</th>
                <th style={styles.th}>Marks</th>
                <th style={styles.th}>Remarks</th>
                <th style={styles.th}>Action</th>
              </tr>
            </thead>

            <tbody>
              {submissions.map((submission) => (
                <SubmissionRow
                  key={submission._id}
                  submission={submission}
                  totalMarks={selected.totalMarks}
                  saving={saving}
                  onGrade={handleGrade}
                  styles={styles}
                />
              ))}
            </tbody>
          </table>

          {submissions.length === 0 && (
            <p>No student submission records found.</p>
          )}
        </section>
      )}
    </div>
  );
}

function SubmissionRow({
  submission,
  totalMarks,
  saving,
  onGrade,
  styles
}) {
  const [marks, setMarks] = useState(
    submission.marksObtained ?? ""
  );
  const [remarks, setRemarks] = useState(
    submission.remarks || ""
  );

  return (
    <tr>
      <td style={styles.td}>{submission.rollNumber}</td>
      <td style={styles.td}>{submission.status}</td>
      <td style={styles.td}>{formatSubmissionDate(submission.submittedAt)}</td>

      <td style={styles.td}>
        {submission.status === "Pending" ? (
          "N/A"
        ) : (
          <input
            style={{ ...styles.input, width: "85px" }}
            type="number"
            min="0"
            max={totalMarks}
            value={marks}
            onChange={(e) => setMarks(e.target.value)}
          />
        )}
      </td>

      <td style={styles.td}>
        <input
          style={styles.input}
          value={remarks}
          onChange={(e) => setRemarks(e.target.value)}
          placeholder="Add remarks"
        />
      </td>

      <td style={styles.td}>
        {submission.status !== "Pending" && (
          <button
            style={styles.button}
            disabled={saving}
            onClick={() => onGrade(submission, marks, remarks)}
          >
            Save Marks
          </button>
        )}
      </td>
    </tr>
  );
}

function formatSubmissionDate(date) {
  return date ? new Date(date).toLocaleDateString("en-IN") : "Not submitted";
}

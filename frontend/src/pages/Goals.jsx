
import { useCallback, useEffect, useState } from "react";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";

const getData = (response) =>
  response?.data?.data ?? response?.data ?? {};

const getGoalList = (response) => {
  const data = getData(response);

  if (Array.isArray(data)) return data;
  if (Array.isArray(data.goals)) return data.goals;
  if (Array.isArray(data.data)) return data.data;

  return [];
};

const formatDate = (date) => {
  if (!date) return "No deadline";

  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "No deadline";

  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
};

export default function Goals() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [progressValues, setProgressValues] = useState({});

  const fetchGoals = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const endpoint = isAdmin
        ? "/goals"
        : `/goals/student/${user.id}`;

      const response = await API.get(endpoint);
      const records = getGoalList(response);

      setGoals(records);

      const initialProgress = {};
      records.forEach((goal) => {
        initialProgress[goal._id] = Number(goal.currentValue ?? goal.progress ?? 0);
      });

      setProgressValues(initialProgress);
    } catch (err) {
      console.error("Failed to fetch goals:", err);
      setError(
        err.response?.data?.message || "Unable to load goals."
      );
    } finally {
      setLoading(false);
    }
  }, [isAdmin, user?.id]);

  useEffect(() => {
    fetchGoals();
  }, [fetchGoals]);

  const updateProgress = async (goal) => {
    const goalId = goal._id;
    const value = Number(progressValues[goalId]);

    if (!Number.isFinite(value) || value < 0) {
      alert("Enter a valid progress value.");
      return;
    }

    setUpdatingId(goalId);

    try {
      await API.patch(`/goals/${goalId}/progress`, {
        currentValue: value,
      });

      await fetchGoals();
    } catch (err) {
      console.error("Failed to update goal:", err);
      alert(
        err.response?.data?.message || "Unable to update goal progress."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return (
      <div className="goals-page">
        <p>Loading goals...</p>
      </div>
    );
  }

  return (
    <div className="goals-page">
      <div className="goals-header">
        <div>
          <h1>{isAdmin ? "Student Goals" : "My Goals"}</h1>
          <p>
            {isAdmin
              ? "Monitor academic goals across students."
              : "Track your targets and update your progress."}
          </p>
        </div>

        <button type="button" onClick={fetchGoals}>
          Refresh
        </button>
      </div>

      {error && (
        <div className="goals-error">
          <p>{error}</p>
          <button type="button" onClick={fetchGoals}>
            Retry
          </button>
        </div>
      )}

      {!error && goals.length === 0 && (
        <div className="goals-empty">
          <h3>No goals found</h3>
          <p>
            {isAdmin
              ? "There are no student goals available."
              : "No goals have been assigned to your account yet."}
          </p>
        </div>
      )}

      {goals.length > 0 && (
        <div className="goals-grid">
          {goals.map((goal) => {
            const progress = Math.min(
              100,
              Math.max(0, Number(goal.progress) || 0)
            );

            const currentValue = Number(
              goal.currentValue ?? progressValues[goal._id] ?? 0
            );

            return (
              <article className="goal-card" key={goal._id}>
                <div className="goal-card-header">
                  <div>
                    <h3>{goal.title || "Untitled Goal"}</h3>
                    {isAdmin && (
                      <p>
                        {goal.studentName || goal.rollNumber || "Student"}
                      </p>
                    )}
                  </div>

                  <span className={`goal-status ${String(goal.status || "In Progress").toLowerCase().replace(/\s+/g, "-")}`}>
                    {goal.status || "In Progress"}
                  </span>
                </div>

                {goal.description && (
                  <p className="goal-description">{goal.description}</p>
                )}

                <div className="goal-progress-details">
                  <div className="goal-progress-label">
                    <span>Progress</span>
                    <strong>{progress.toFixed(0)}%</strong>
                  </div>

                  <div className="goal-progress-track">
                    <div
                      className="goal-progress-fill"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>

                <div className="goal-metadata">
                  {goal.targetCGPA != null && (
                    <div>
                      <span>Target CGPA</span>
                      <strong>{goal.targetCGPA}</strong>
                    </div>
                  )}

                  {goal.deadline || goal.targetDate ? (
                    <div>
                      <span>Deadline</span>
                      <strong>
                        {formatDate(goal.deadline || goal.targetDate)}
                      </strong>
                    </div>
                  ) : null}

                  {goal.targetValue != null && (
                    <div>
                      <span>Target Value</span>
                      <strong>
                        {goal.targetValue} {goal.unit || ""}
                      </strong>
                    </div>
                  )}
                </div>

                {!isAdmin && (
                  <div className="goal-update">
                    <label htmlFor={`progress-${goal._id}`}>
                      Update current value
                    </label>

                    <div className="goal-update-controls">
                      <input
                        id={`progress-${goal._id}`}
                        type="number"
                        min="0"
                        value={progressValues[goal._id] ?? currentValue}
                        onChange={(event) =>
                          setProgressValues((previous) => ({
                            ...previous,
                            [goal._id]: event.target.value,
                          }))
                        }
                      />

                      <button
                        type="button"
                        disabled={updatingId === goal._id}
                        onClick={() => updateProgress(goal)}
                      >
                        {updatingId === goal._id ? "Saving..." : "Update"}
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

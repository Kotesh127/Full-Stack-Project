
import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid
} from "recharts";

export default function PerformanceChart({ data = [] }) {
  const chartData = data.map((record) => ({
    subject: record.subject,
    marks: Number(record.totalMarks)
  }));

  return (
    <div style={styles.container}>
      <h4 style={styles.heading}>
        Subject Performance Overview
      </h4>

      {chartData.length === 0 ? (
        <p>No subject performance data available.</p>
      ) : (
        <div style={{ width: "100%", height: 320 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 20, right: 20, left: 0, bottom: 45 }}
            >
              <CartesianGrid strokeDasharray="3 3" />

              <XAxis
                dataKey="subject"
                angle={-15}
                textAnchor="end"
                interval={0}
                height={65}
                tick={{ fontSize: 11 }}
              />

              <YAxis
                domain={[0, 100]}
                label={{
                  value: "Marks",
                  angle: -90,
                  position: "insideLeft"
                }}
              />

              <Tooltip />

              <Bar
                dataKey="marks"
                name="Total Marks"
                fill="#2563eb"
                radius={[5, 5, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    backgroundColor: "#ffffff",
    padding: "20px",
    borderRadius: "8px",
    border: "1px solid #e2e8f0",
    marginTop: "20px"
  },
  heading: {
    margin: "0 0 16px",
    color: "#1e293b"
  }
};

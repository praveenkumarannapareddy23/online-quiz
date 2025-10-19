import React from "react";

const StudentResults = ({ results }) => (
  <div className="results-section">
    <h3>📊 My Results</h3>
    {results.length === 0 ? (
      <p>No results yet.</p>
    ) : (
      <table>
        <thead>
          <tr>
            <th>Quiz</th>
            <th>Score</th>
            <th>Total Marks</th>
            <th>Percentage</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          {results.map((res) => (
            <tr key={res.id}>
              <td>{res.quiz?.title}</td>
              <td>{res.score}</td>
              <td>{res.totalMarks}</td>
              <td>{res.percentage.toFixed(2)}%</td>
              <td>{new Date(res.attemptedAt).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    )}
  </div>
);

export default StudentResults;

// src/components/teacher/ExamManager.js
import React, { useState, useEffect } from "react";
import api from "../../services/api";
import "./TeacherDashboard.css";

const ExamManager = ({ teacher }) => {
  const [quizzes, setQuizzes] = useState([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchScheduledQuizzes();
  }, []);

  const fetchScheduledQuizzes = async () => {
    try {
      const response = await api.get("/quizzes/my-quizzes");
      if (response.data.success) {
        // Filter only quizzes that have startTime set
        setQuizzes(response.data.quizzes.filter((q) => q.startTime));
      } else {
        setMessage(response.data.message || "No scheduled quizzes.");
      }
    } catch (error) {
      console.error(error);
      setMessage("Failed to fetch scheduled quizzes.");
    }
  };

  return (
    <div className="exam-manager">
      <h3>📊 My Exams (Performance Analytics)</h3>
      {message && <div className="message">{message}</div>}

      {quizzes.length === 0 ? (
        <p>No scheduled exams yet.</p>
      ) : (
        <table className="quiz-table">
          <thead>
            <tr>
              <th>Quiz Title</th>
              <th>Branch</th>
              <th>Semester</th>
              <th>Section</th>
              <th>Start Time</th>
              <th>End Time</th>
              <th>Analytics</th>
            </tr>
          </thead>
          <tbody>
            {quizzes.map((quiz) => (
              <tr key={quiz.quizId}>
                <td>{quiz.title}</td>
                <td>{quiz.branch?.branchName || "-"}</td>
                <td>{quiz.semester?.semesterName || "-"}</td>
                <td>{quiz.section?.sectionName || "-"}</td>
                <td>{new Date(quiz.startTime).toLocaleString()}</td>
                <td>{new Date(quiz.endTime).toLocaleString()}</td>
                <td>
                  <button className="view-btn" disabled>
                    View Analytics
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default ExamManager;

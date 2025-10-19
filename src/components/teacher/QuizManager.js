import React, { useState, useEffect } from "react";
import api from "../../services/api";
import "./QuizManager.css";

const QuizManager = ({ teacher }) => {
  const [quizzes, setQuizzes] = useState([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchQuizzes();
  }, []);

  const fetchQuizzes = async () => {
    try {
      const response = await api.get("/quizzes/my-quizzes");
      if (response.data.success) {
        setQuizzes(response.data.quizzes || []);
        setMessage("");
      } else {
        setMessage(response.data.message || "No quizzes found.");
      }
    } catch (error) {
      console.error("Error fetching quizzes:", error);
      setMessage("Failed to fetch quizzes. Please login again.");
    }
  };

  const deleteQuiz = async (quizId, title) => {
    if (window.confirm(`Are you sure you want to delete "${title}"?`)) {
      try {
        const response = await api.delete(`/quizzes/${quizId}`);
        if (response.data.success) {
          setMessage("✅ Quiz deleted successfully.");
          fetchQuizzes();
        } else {
          setMessage(response.data.message || "Failed to delete quiz.");
        }
      } catch (error) {
        console.error("Error deleting quiz:", error);
        setMessage("Error deleting quiz.");
      }
    }
  };

  const deleteSchedule = async (scheduleId) => {
    if (window.confirm(`Are you sure you want to delete this schedule?`)) {
      try {
        const response = await api.delete(`/quizzes/schedule/${scheduleId}`);
        if (response.data.success) {
          setMessage("✅ Schedule deleted successfully.");
          fetchQuizzes();
        } else {
          setMessage(response.data.message || "Failed to delete schedule.");
        }
      } catch (error) {
        console.error("Error deleting schedule:", error);
        setMessage("Error deleting schedule.");
      }
    }
  };

  return (
    <div className="quiz-manager">
      <h3>📋 My Quizzes</h3>
      {message && <div className="message">{message}</div>}

      {quizzes.length === 0 ? (
        <p>No quizzes created yet.</p>
      ) : (
        <div className="quiz-list">
          {quizzes.map((quiz) => {
            const hasSchedules = quiz.schedules && quiz.schedules.length > 0;

            return (
              <div key={quiz.quizId} className="quiz-card">
                <div className="quiz-header">
                  <h4>{quiz.title}</h4>
                  <p>{quiz.description}</p>
                  <p>
                    <strong>Duration:</strong> {quiz.duration} min
                  </p>

                  {/* Disable quiz delete if schedules exist */}
                  <button
                    className={`delete-btn ${hasSchedules ? "disabled" : ""}`}
                    disabled={hasSchedules}
                    onClick={() =>
                      !hasSchedules && deleteQuiz(quiz.quizId, quiz.title)
                    }
                    title={
                      hasSchedules
                        ? "This quiz has schedules. Remove schedules first."
                        : "Delete quiz"
                    }
                  >
                    🗑 {hasSchedules ? "Scheduled - Can't Delete" : "Delete Quiz"}
                  </button>
                </div>

                {/* Display schedules */}
                <div className="quiz-schedules">
                  <h5>📅 Scheduled For:</h5>
                  {hasSchedules ? (
                    <table className="schedule-table">
                      <thead>
                        <tr>
                          <th>Branch</th>
                          <th>Semester</th>
                          <th>Section</th>
                          <th>Start Time</th>
                          <th>End Time</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {quiz.schedules.map((schedule) => (
                          <tr key={schedule.scheduleId}>
                            <td>{schedule.branch?.branchName || "-"}</td>
                            <td>{schedule.semester?.semesterName || "-"}</td>
                            <td>{schedule.section?.sectionName || "-"}</td>
                            <td>
                              {schedule.startTime
                                ? new Date(schedule.startTime).toLocaleString()
                                : "-"}
                            </td>
                            <td>
                              {schedule.endTime
                                ? new Date(schedule.endTime).toLocaleString()
                                : "-"}
                            </td>
                            <td>
                              <button
                                className="delete-schedule-btn"
                                onClick={() =>
                                  deleteSchedule(schedule.scheduleId)
                                }
                              >
                                Remove
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <p className="no-schedule">No schedules yet.</p>
                  )}
                </div>

                <div className="quiz-questions-info">
                  <p>
                    <strong>Questions:</strong> {quiz.questions?.length || 0}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default QuizManager;

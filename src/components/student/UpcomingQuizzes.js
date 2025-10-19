// src/components/student/UpcomingQuizzes.js
import React from "react";
import dayjs from "dayjs";
import api from "../../services/api";
import "./UpcomingQuizzes.css";

// Accept quizzes and the onStartQuiz function as props
const UpcomingQuizzes = ({ quizzes = [], onStartQuiz }) => {
  const now = dayjs();

  const getStatus = (quizSchedule) => {
    const start = dayjs(quizSchedule.startTime);
    const end = dayjs(quizSchedule.endTime);
    if (now.isBefore(start)) return { text: "Available", color: "green" };
    if (now.isAfter(end)) return { text: "Expired", color: "red" };
    return { text: "Ongoing", color: "orange" };
  };

  const getQuizType = (questions = []) => {
    if (!questions?.length) return "N/A";
    const types = [
      ...new Set(questions.map((q) => q.questionType?.toUpperCase())),
    ];
    return types.length === 1 ? types[0].replace("_", " ") : "MIXED";
  };

  const handleStartQuiz = async (quizId) => {
    if (!quizId) {
      console.error("Attempted to start quiz with an invalid ID.");
      return;
    }
    try {
      // Create the attempt on the backend
      await api.post(`/student/start/${quizId}`);

      // On success, call the function passed from App.js.
      // This updates the state in App.js, which causes it to render the QuizPage.
      onStartQuiz(quizId);
    } catch (error) {
      console.error("Error starting quiz:", error.response?.data);
      alert(
        error.response?.data?.message ||
          "Failed to start quiz! You may have already completed this quiz or it may have expired."
      );
    }
  };

  if (!quizzes.length) {
    return <p className="no-quizzes">No upcoming quizzes available.</p>;
  }

  return (
    <div className="upcoming-quizzes">
      <h3>Upcoming Quizzes</h3>
      <table className="quiz-table">
        <thead>
          <tr>
            <th>Quiz Name</th>
            <th>Questions</th>
            <th>Duration</th>
            <th>Total Marks</th>
            <th>Type</th>
            <th>Start Time</th>
            <th>End Time</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {quizzes.map((quizSchedule) => {
            const quiz = quizSchedule.quiz;
            const status = getStatus(quizSchedule);
            return (
              <tr key={quizSchedule.id}>
                <td>{quiz.title}</td>
                <td>{quiz.questionsCount || "—"}</td>
                <td>{quiz.duration || "N/A"} min</td>
                <td>{quiz.totalMarks || "—"}</td>
                <td>{getQuizType(quiz.questions)}</td>
                <td>
                  {dayjs(quizSchedule.startTime).format("MMM D, YYYY hh:mm A")}
                </td>
                <td>
                  {dayjs(quizSchedule.endTime).format("MMM D, YYYY hh:mm A")}
                </td>
                <td>
                  <span className={`status-badge ${status.color}`}>
                    {status.text}
                  </span>
                </td>
                <td>
                  {status.text === "Available" || status.text === "Ongoing" ? (
                    <button
                      className="start-btn"
                      onClick={() => handleStartQuiz(quiz.id)}
                    >
                      {status.text === "Available" ? "Start Test" : "Resume"}
                    </button>
                  ) : (
                    <button className="expired-btn" disabled>
                      Expired
                    </button>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default UpcomingQuizzes;

import React from "react";
import "./UpcomingQuizzes.css";
import dayjs from "dayjs";

const UpcomingQuizzes = ({ quizzes = [] }) => {
  const now = dayjs();

  const getStatus = (quiz) => {
    const start = dayjs(quiz.startTime);
    const end = dayjs(quiz.endTime);

    if (now.isBefore(start)) return "Upcoming";
    if (now.isAfter(end)) return quiz.attempted ? "Result" : "Expired";
    return "Ongoing";
  };

  const getQuizType = (questions = []) => {
    if (!questions.length) return "N/A";
    const types = [...new Set(questions.map(q => q.questionType?.toUpperCase()))];
    return types.length === 1 ? types[0].replace("_", " ") : "MIXED";
  };

  if (!quizzes.length)
    return <p className="no-quizzes">No upcoming quizzes available.</p>;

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
          </tr>
        </thead>
        <tbody>
          {quizzes.map((quiz, i) => (
            <tr key={i}>
              <td>{quiz.quiz.title}</td>
              <td>{quiz.quiz.questions?.length || "—"}</td>
              <td>{quiz.quiz.duration || "N/A"} min</td>
              <td>{quiz.quiz.totalMarks || "—"}</td>
              <td>{getQuizType(quiz.quiz.questions)}</td>
              <td>{dayjs(quiz.startTime).format("MMM D, YYYY hh:mm A")}</td>
              <td>{dayjs(quiz.endTime).format("MMM D, YYYY hh:mm A")}</td>
              <td>
                <span
                  className={`status-badge ${
                    getStatus(quiz) === "Expired"
                      ? "red"
                      : getStatus(quiz) === "Ongoing"
                      ? "orange"
                      : "green"
                  }`}
                >
                  {getStatus(quiz)}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default UpcomingQuizzes;

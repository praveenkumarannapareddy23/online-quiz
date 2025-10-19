import React, { useState } from "react";
import api from "../../services/api";

const ProfileSection = ({ student, onProfileUpdate }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState(student);
  const [message, setMessage] = useState("");

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.put("/student/profile", formData);
      setMessage("Profile updated successfully ✅");
      setIsEditing(false);
      onProfileUpdate();
    } catch {
      setMessage("Failed to update profile ❌");
    }
  };

  return (
    <section className="student-profile">
      <h3>Profile Information</h3>
      {message && <p className="message">{message}</p>}

      {isEditing ? (
        <form onSubmit={handleSubmit} className="profile-form">
          <label>Name</label>
          <input name="name" value={formData.name} onChange={handleChange} required />

          <label>Branch</label>
          <input name="branch" value={formData.branch} onChange={handleChange} required />

          <label>Section</label>
          <input name="section" value={formData.section} onChange={handleChange} required />

          <label>Semester</label>
          <select name="semester" value={formData.semester} onChange={handleChange} required>
            <option value="">Select Semester</option>
            {[...Array(8).keys()].map((i) => (
              <option key={i + 1} value={`Semester ${i + 1}`}>
                Semester {i + 1}
              </option>
            ))}
          </select>

          <div className="buttons">
            <button type="submit" className="save-btn">Save</button>
            <button type="button" className="cancel-btn" onClick={() => setIsEditing(false)}>
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div className="profile-display">
          <p><strong>ID:</strong> {student.stdId}</p>
          <p><strong>Name:</strong> {student.name}</p>
          <p><strong>Email:</strong> {student.email}</p>
          <p><strong>Branch:</strong> {student.branch}</p>
          <p><strong>Section:</strong> {student.section}</p>
          <p><strong>Semester:</strong> {student.semester}</p>
          
        </div>
      )}
    </section>
  );
};

export default ProfileSection;

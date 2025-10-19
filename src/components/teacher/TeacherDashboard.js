import React, { useState } from 'react';
import axios from 'axios';
import QuizCreator from './QuizCreator';
import QuizManager from './QuizManager';
import QuizScheduler from './QuizScheduler';
import ExamManager from './ExamManager';
import './TeacherDashboard.css';

const TeacherDashboard = ({ teacher, onLogout }) => {
    const [activeTab, setActiveTab] = useState('profile');
    const [isEditing, setIsEditing] = useState(false);
    const [profileData, setProfileData] = useState({
        empId: teacher.empId,
        name: teacher.name,
        email: teacher.email,
        branch: teacher.branch||'',
    });
    const [message, setMessage] = useState('');
    const [currentTeacher, setCurrentTeacher] = useState(teacher);

    const handleLogout = () => {
        sessionStorage.removeItem('teacher');
        onLogout();
    };

    const handleChange = (e) => {
        setProfileData({ ...profileData, [e.target.name]: e.target.value });
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            const response = await axios.put('http://localhost:8081/api/teachers/update-profile', profileData);
            if (response.data.success) {
                setMessage('Profile updated successfully');
                setCurrentTeacher(response.data.teacher);
                sessionStorage.setItem('teacher', JSON.stringify(response.data.teacher));
                setIsEditing(false);
            }
        } catch (error) {
            setMessage(error.response?.data?.message || 'Failed to update profile');
        }
    };

    const handleCancel = () => {
        setProfileData({
            empId: currentTeacher.empId,
            name: currentTeacher.name,
            email: currentTeacher.email,
            branch: currentTeacher.branch
        });
        setIsEditing(false);
        setMessage('');
    };

    return (
        <div className="teacher-dashboard">
            <div className="teacher-dashboard-header">
                <h2>Teacher Dashboard</h2>
                <div className="teacher-info">
                    <span>Welcome, {currentTeacher.name}</span>
                    <button onClick={handleLogout}>Logout</button>
                </div>
            </div>
            
            <div className="dashboard-tabs">
                <button 
                    className={activeTab === 'profile' ? 'tab-active' : 'tab'}
                    onClick={() => setActiveTab('profile')}
                >
                    Profile
                </button>
                <button 
                    className={activeTab === 'create-quiz' ? 'tab-active' : 'tab'}
                    onClick={() => setActiveTab('create-quiz')}
                >
                    Create Quiz
                </button>
                <button 
                    className={activeTab === 'manage-quizzes' ? 'tab-active' : 'tab'}
                    onClick={() => setActiveTab('manage-quizzes')}
                >
                    My Quizzes
                </button>
                <button 
                    className={activeTab === 'schedule-exam' ? 'tab-active' : 'tab'}
                    onClick={() => setActiveTab('schedule-exam')}
                >
                    Schedule Exam
                </button>
                <button 
                    className={activeTab === 'manage-exams' ? 'tab-active' : 'tab'}
                    onClick={() => setActiveTab('manage-exams')}
                >
                    My Exams
                </button>
            </div>
            
            <div className="teacher-dashboard-content">
                {activeTab === 'profile' && (
                    <div className="teacher-profile">
                        <div className="profile-header">
                            <h3>Profile Information</h3>
                            {!isEditing && (
                                <button className="edit-btn" onClick={() => setIsEditing(true)}>
                                    Edit Profile
                                </button>
                            )}
                        </div>
                        
                        {message && <div className="message">{message}</div>}
                        
                        {isEditing ? (
                            <form onSubmit={handleUpdate} className="profile-form">
                                <div className="form-group">
                                    <label>Employee ID:</label>
                                    <input
                                        type="text"
                                        value={profileData.empId}
                                        disabled
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Name:</label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={profileData.name}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Email:</label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={profileData.email}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Branch:</label>
                                    <input
                                        type="text"
                                        name="branch"
                                        value={profileData.branch}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                                <div className="form-buttons">
                                    <button type="submit" className="save-btn">Save</button>
                                    <button type="button" className="cancel-btn" onClick={handleCancel}>Cancel</button>
                                </div>
                            </form>
                        ) : (
                            <div className="profile-display">
                                <p><strong>Employee ID:</strong> {currentTeacher.empId}</p>
                                <p><strong>Name:</strong> {currentTeacher.name}</p>
                                <p><strong>Email:</strong> {currentTeacher.email}</p>
                                <p><strong>Branch:</strong> {currentTeacher.branch}</p>
                            </div>
                        )}
                    </div>
                )}
                
                {activeTab === 'create-quiz' && <QuizCreator teacher={currentTeacher} />}
                {activeTab === 'manage-quizzes' && <QuizManager teacher={currentTeacher} />}
                {activeTab === 'schedule-exam' && <QuizScheduler teacher={currentTeacher} />}
                {activeTab === 'manage-exams' && <ExamManager teacher={currentTeacher} />}
            </div>
        </div>
    );
};

export default TeacherDashboard;

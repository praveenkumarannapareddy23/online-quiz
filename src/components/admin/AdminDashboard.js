import React, { useState } from 'react';
import TeacherManagement from './TeacherManagement';
import StudentManagement from './StudentManagement';
import AcademicManagement from './AcademicManagement';
import './AdminDashboard.css';

const AdminDashboard = ({ admin, onLogout }) => {
    const [activeTab, setActiveTab] = useState('teachers');

    const handleLogout = () => {
        // Clear sessionStorage since we stored token and admin there
        sessionStorage.removeItem('token');
        sessionStorage.removeItem('admin');
        onLogout();
    };

    return (
        <div className="dashboard">
            <div className="dashboard-header">
                <h2>Admin Dashboard</h2>
                <div className="admin-info">
                    <span>Welcome, {admin.username || admin.name}</span>
                    <button onClick={handleLogout}>Logout</button>
                </div>
            </div>

            <div className="dashboard-tabs">
                <button
                    className={activeTab === 'teachers' ? 'tab-active' : 'tab'}
                    onClick={() => setActiveTab('teachers')}
                >
                    Teachers
                </button>
                <button
                    className={activeTab === 'students' ? 'tab-active' : 'tab'}
                    onClick={() => setActiveTab('students')}
                >
                    Students
                </button>
                <button
                    className={activeTab === 'academic' ? 'tab-active' : 'tab'}
                    onClick={() => setActiveTab('academic')}
                >
                    Academic
                </button>
            </div>

            <div className="dashboard-content">
                {activeTab === 'teachers' && <TeacherManagement />}
                {activeTab === 'students' && <StudentManagement />}
                {activeTab === 'academic' && <AcademicManagement />}
            </div>
        </div>
    );
};

export default AdminDashboard;
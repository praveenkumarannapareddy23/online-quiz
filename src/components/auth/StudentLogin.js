// src/components/auth/StudentLogin.js
import React, { useState } from 'react';
// 🛑 CRITICAL CHANGE: Import the configured api instance
import api from '../../services/api'; 
import StudentForgotPassword from './StudentForgotPassword';
import './StudentLogin.css';

const StudentLogin = ({ onLogin }) => {
    const [credentials, setCredentials] = useState({ email: '', password: '' });
    const [message, setMessage] = useState('');
    const [showForgot, setShowForgot] = useState(false);

    const handleChange = (e) => {
        setCredentials({ ...credentials, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');

    try {
        const response = await api.post('/auth/login', credentials);
        const { success, role, token, message: serverMessage } = response.data;

        if (success && role === 'student') {
            // Save token and email in sessionStorage
            sessionStorage.setItem('token', token);
            sessionStorage.setItem('student', JSON.stringify(response.data.student));

            setMessage("✅ Login successful");
            onLogin(response.data.student ); // pass basic info
        } else if (success && role !== 'student') {
            setMessage(`Login successful, but you logged in as a ${role}. Please use the correct portal.`);
        } else {
            setMessage(serverMessage || "Invalid credentials");
        }
    } catch (error) {
        const errorMessage = error.response?.data?.message || 'Invalid credentials or connection error.';
        setMessage(errorMessage);
    }
};


    if (showForgot) {
        return <StudentForgotPassword onBack={() => setShowForgot(false)} />;
    }

    return (
        <div className="student-login-container">
            <form className="student-login-form" onSubmit={handleSubmit}>
                <h2>Student Login</h2>
                <input
                    type="email"
                    name="email"
                    placeholder="Email Address"
                    value={credentials.email}
                    onChange={handleChange}
                    required
                />
                <input
                    type="password"
                    name="password"
                    placeholder="Password"
                    value={credentials.password}
                    onChange={handleChange}
                    required
                />
                <button type="submit">Login</button>
                {message && <p className="message">{message}</p>}

                <div className="forgot-password-link">
                    <button
                        type="button"
                        onClick={() => setShowForgot(true)}
                        className="link-button"
                    >
                        Forgot Password?
                    </button>
                </div>
                
                <div className="default-info">
                    <small>Default password: Student@2024!</small>
                </div>
            </form>
        </div>
    );
};

export default StudentLogin;
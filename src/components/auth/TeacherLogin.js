// src/components/auth/TeacherLogin.js
import React, { useState } from 'react';
import api from '../../services/api'; 
import TeacherForgotPassword from './TeacherForgotPassword';

const TeacherLogin = ({ onLogin }) => {
    const [credentials, setCredentials] = useState({ email: "", password: "" });
    const [message, setMessage] = useState("");
    const [showForgot, setShowForgot] = useState(false); 

    const handleChange = (e) => {
        setCredentials({ ...credentials, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");

        try {
            // 🛑 CRITICAL CHANGE: Use the configured 'api' instance
            const response = await api.post("/auth/login",{
                email: credentials.email.trim().toLowerCase(),
                password: credentials.password
            });
            const { success, user, role, token, message: serverMessage } = response.data;

            if (success && role === 'teacher') {
                // 🛑 CRITICAL CHANGE: Use sessionStorage and store token/user
                sessionStorage.setItem("token", token);
                sessionStorage.setItem("teacher", JSON.stringify(response.data.teacher));

                onLogin(response.data.teacher);
            } else if (success && role !== 'teacher') {
                setMessage(`Login successful, but you logged in as a ${role}. Please use the correct portal.`);
            } else {
                setMessage(serverMessage || "Invalid credentials");
            }
        } catch (error) {
            const errorMessage = error.response?.data?.message || "Invalid credentials or connection error.";
            setMessage(errorMessage);
        }
    };

    if (showForgot) {
        return <TeacherForgotPassword onBack={() => setShowForgot(false)} />;
    }

    return (
        <div className="login-container">
            <form className="login-form" onSubmit={handleSubmit}>
                <h2>Teacher Login</h2>
                <input
                    type="email"
                    name="email"
                    placeholder="Email"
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
                    <small>Default password: TeachSecure@2024!</small>
                </div>
            </form>
        </div>
    );
};

export default TeacherLogin;

import React, { useState } from "react";
import "./AIResumeAssistant.css";

function AIResumeAssistant() {
    const [message, setMessage] = useState("");
    const [messages, setMessages] = useState([
        {
            sender: "ai",
            text: "Hello! Welcome to your AI Resume Assistant. You can ask me about your resume, career, skills and job opportunities."
        }
    ]);

    const quickActions = [
        {
            icon: "📄",
            title: "Resume Suggestions",
            description: "Improve your resume",
            prompt: "Give me suggestions to improve my resume."
        },
        {
            icon: "🎯",
            title: "Career Objective",
            description: "Generate an objective",
            prompt: "Help me write a professional career objective."
        },
        {
            icon: "📊",
            title: "Skill Gap Analysis",
            description: "Find missing skills",
            prompt: "How can I identify skills I need to improve?"
        },
        {
            icon: "🚀",
            title: "Career Guidance",
            description: "Plan your career",
            prompt: "Suggest a career path for an IT student."
        },
        {
            icon: "💼",
            title: "Job Recommendations",
            description: "Explore job roles",
            prompt: "Suggest suitable entry-level IT job roles."
        }
    ];

    const getAssistantReply = (text) => {
        const question = text.toLowerCase();

        if (question.includes("objective")) {
            return "Here is a sample Career Objective:\n\nTo obtain an entry-level opportunity in the IT industry where I can apply my programming knowledge, develop technical skills and contribute to real-world software projects while continuously learning new technologies.";
        }

        if (question.includes("skill")) {
            return "You can explore these skills based on your career goals:\n\n• Python\n• Data Structures and Algorithms\n• SQL and Database Management\n• React.js\n• Git and GitHub\n• Communication Skills\n\nChoose skills according to the job role you want.";
        }

        if (question.includes("career") || question.includes("job")) {
            return "As an IT student, you can explore roles such as:\n\n• Junior Software Developer\n• Python Developer\n• Frontend Developer\n• Web Developer\n• Junior Data Analyst\n\nBuild projects and practice interview questions for your selected role.";
        }

        return "Thanks for your question! I can help you with resume improvement, career objectives, technical skills and career planning. For personalized resume feedback, we will connect this page to your backend AI service in the next development phase.";
    };

    const sendMessage = (customMessage) => {
        const text = (customMessage || message).trim();

        if (!text) return;

        setMessages((previous) => [
            ...previous,
            { sender: "user", text },
            { sender: "ai", text: getAssistantReply(text) }
        ]);

        setMessage("");
    };

    return (
        <div className="ai-assistant-page">

            <div className="ai-assistant-banner">
                <div className="banner-robot">🤖</div>

                <div className="banner-content">
                    <span className="banner-tag">YOUR PERSONAL AI GUIDE</span>
                    <h1>AI Resume Assistant</h1>
                    <p>
                        Improve your resume, discover new skills and
                        take the next step in your career.
                    </p>
                </div>

                <div className="banner-decoration">
                    Smarter Resume.<br />
                    Brighter Career. ✨
                </div>
            </div>

            <div className="quick-action-heading">
                <h2>⚡ Quick Actions</h2>
                <p>Choose what you need help with</p>
            </div>

            <div className="quick-action-grid">
                {quickActions.map((action, index) => (
                    <button
                        className={`quick-action-card action-${index + 1}`}
                        key={action.title}
                        onClick={() => sendMessage(action.prompt)}
                    >
                        <span className="action-icon">{action.icon}</span>

                        <span className="action-details">
                            <strong>{action.title}</strong>
                            <small>{action.description}</small>
                        </span>

                        <span className="action-arrow">→</span>
                    </button>
                ))}
            </div>

            <div className="assistant-main-grid">

                <div className="resume-overview-column">

                    <div className="resume-overview-card">
                        <h2>📋 Resume Overview</h2>

                        <div className="overview-empty">
                            <span>📄</span>
                            <h3>Your Resume Insights</h3>
                            <p>
                                Your latest resume information will
                                appear here after database integration.
                            </p>
                        </div>

                        <div className="overview-note">
                            <span>✨</span>
                            Upload and analyze your resume to get
                            personalized insights.
                        </div>
                    </div>

                    <div className="profile-improvement-card">
                        <span className="trophy-icon">🏆</span>
                        <h3>Improve Your Profile</h3>
                        <p>
                            Build a stronger resume and prepare
                            for better career opportunities.
                        </p>
                        <button onClick={() => sendMessage(
                            "How can I improve my professional profile?"
                        )}>
                            Get Guidance →
                        </button>
                    </div>

                </div>

                <div className="ai-chat-card">

                    <div className="chat-header">
                        <div className="chat-avatar">🤖</div>

                        <div>
                            <h2>AI Chat Assistant</h2>
                            <p>Your personal resume guide</p>
                        </div>

                        <span className="online-status">
                            <span></span> Online
                        </span>
                    </div>

                    <div className="chat-messages">
                        {messages.map((item, index) => (
                            <div
                                className={`chat-message ${item.sender}`}
                                key={index}
                            >
                                {item.sender === "ai" && (
                                    <div className="message-avatar">🤖</div>
                                )}

                                <div className="message-bubble">
                                    {item.text}
                                </div>

                                {item.sender === "user" && (
                                    <div className="message-avatar user-avatar">
                                        👤
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>

                    <div className="chat-suggestions">
                        <button onClick={() => sendMessage(
                            "How can I improve my resume?"
                        )}>
                            Improve my resume
                        </button>

                        <button onClick={() => sendMessage(
                            "Which skills should I learn?"
                        )}>
                            Skills to learn
                        </button>

                        <button onClick={() => sendMessage(
                            "Suggest a career path."
                        )}>
                            Career path
                        </button>
                    </div>

                    <form
                        className="chat-input-area"
                        onSubmit={(event) => {
                            event.preventDefault();
                            sendMessage();
                        }}
                    >
                        <span className="input-sparkle">✨</span>

                        <input
                            type="text"
                            placeholder="Ask anything about your resume..."
                            value={message}
                            onChange={(event) => setMessage(event.target.value)}
                        />

                        <button type="submit" aria-label="Send message">
                            ➤
                        </button>
                    </form>

                    <p className="chat-disclaimer">
                        AI responses are suggestions. Review them before
                        adding information to your resume.
                    </p>

                </div>
            </div>
        </div>
    );
}

export default AIResumeAssistant;

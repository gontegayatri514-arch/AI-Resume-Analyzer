import { jsPDF } from "jspdf";
import { useState } from "react";

import ResumeHistory from "./components/ResumeHistory";
import JobMatch from "./components/JobMatch";
import AIResumeAssistant from "./components/AIResumeAssistant";
import ResumeForm from "./components/ResumeForm";
import Login from "./components/Login";
import Register from "./components/Register";

import axiosInstance from "./api/axiosInstance";
import "./App.css";

function App() {
    // Authentication
    const [currentUser, setCurrentUser] = useState(() => {
        try {
            const savedUser = sessionStorage.getItem("user");
            return savedUser ? JSON.parse(savedUser) : null;
        } catch {
            return null;
        }
    });

    const [showRegister, setShowRegister] = useState(false);
    const [sidebarOpen, setSidebarOpen] = useState(false);

    // Resume states
    const [file, setFile] = useState(null);
    const [message, setMessage] = useState("");
    const [extractedText, setExtractedText] = useState("");
    const [skills, setSkills] = useState([]);
    const [suggestions, setSuggestions] = useState([]);
    const [atsResult, setAtsResult] = useState(null);
    const [generatedResume, setGeneratedResume] = useState(null);
    const [resumeId, setResumeId] = useState(null);

    // Dashboard history states
    const [refreshTrigger, setRefreshTrigger] = useState(0);
    const [resumeHistory, setResumeHistory] = useState([]);

    const userName =
        currentUser?.fullName ||
        currentUser?.name ||
        currentUser?.email?.split("@")[0] ||
        "User";

    // Resume sections
    const resumeSections = [
        ["PROFESSIONAL SUMMARY", "summary"],
        ["TECHNICAL SKILLS", "skills"],
        ["EDUCATION", "education"],
        ["INTERNSHIP / EXPERIENCE", "experience"],
        ["ACADEMIC PROJECTS", "projects"],
        ["CERTIFICATIONS", "certifications"],
        ["ACHIEVEMENTS", "achievements"]
    ];

    // Dashboard statistics
    const analyzedHistory = resumeHistory
        .filter(
            (item) =>
                item.atsScore !== null &&
                item.atsScore !== undefined &&
                Number.isFinite(Number(item.atsScore))
        )
        .sort(
            (a, b) =>
                new Date(b.analyzedAt || b.uploadedAt) -
                new Date(a.analyzedAt || a.uploadedAt)
        );

    const averageATS =
        analyzedHistory.length > 0
            ? Math.round(
                analyzedHistory.reduce(
                    (total, item) =>
                        total + Number(item.atsScore),
                    0
                ) / analyzedHistory.length
            )
            : null;

    const latestATS =
        atsResult?.score ??
        analyzedHistory[0]?.atsScore ??
        null;

    // Logout
    const handleLogout = () => {
        sessionStorage.removeItem("token");
        sessionStorage.removeItem("user");

        setCurrentUser(null);
        setShowRegister(false);
        setSidebarOpen(false);

        setFile(null);
        setMessage("");
        setExtractedText("");
        setSkills([]);
        setSuggestions([]);
        setAtsResult(null);
        setGeneratedResume(null);
        setResumeId(null);
        setRefreshTrigger(0);
        setResumeHistory([]);
    };

    // Reset previous analysis
    const resetAnalysis = () => {
        setExtractedText("");
        setSkills([]);
        setSuggestions([]);
        setAtsResult(null);
        setGeneratedResume(null);
        setResumeId(null);
        setMessage("");
    };

    // Upload and Analyze Resume
    const handleUpload = async () => {
        if (!file) {
            setMessage("Please select a resume first.");
            return;
        }

        const formData = new FormData();
        formData.append("resume", file);

        try {
            setMessage("Analyzing resume...");
            resetAnalysis();

            // Step 1: Upload PDF
            const response = await axiosInstance.post(
                "/api/resume/extract",
                formData
            );

            const extracted = response.data.text;
            const uploadedResumeId = response.data.resumeId;

            if (!uploadedResumeId) {
                throw new Error("Resume ID was not received.");
            }

            setExtractedText(extracted);
            setResumeId(uploadedResumeId);

            // Step 2: Detect skills
            const skillsResponse = await axiosInstance.post(
                "/api/resume/analyze",
                { text: extracted }
            );

            setSkills(skillsResponse.data.skills || []);

            // Step 3: Suggestions
            const suggestionsResponse = await axiosInstance.post(
                "/api/resume/suggestions",
                { text: extracted }
            );

            const generatedSuggestions =
                suggestionsResponse.data.suggestions || [];

            setSuggestions(generatedSuggestions);

            // Step 4: ATS Score
            const atsResponse = await axiosInstance.post(
                "/api/resume/ats-score",
                { text: extracted }
            );

            setAtsResult(atsResponse.data);

            // Step 5: Save analysis
            await axiosInstance.post(
                "/api/resume/save-analysis",
                {
                    resumeId: uploadedResumeId,
                    atsScore: atsResponse.data.score,
                    suggestions: generatedSuggestions
                }
            );

            // Step 6: Refresh history
            setRefreshTrigger((prev) => prev + 1);

            setMessage(
                "Resume analyzed and saved successfully!"
            );

        } catch (error) {
            console.error("Analysis Error:", error);

            setMessage(
                error.response?.data?.message ||
                error.message ||
                "Analysis failed."
            );
        }
    };

    // Generate Resume
    const handleGenerateResume = (data) => {
        setGeneratedResume(data);
    };

    // Download Resume PDF
    const handleDownloadPDF = () => {
        if (!generatedResume) return;

        const doc = new jsPDF();
        const data = generatedResume;

        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();

        const margin = 20;
        const maxWidth = pageWidth - margin * 2;
        let y = 22;

        const navy = [25, 55, 95];
        const dark = [45, 50, 60];
        const grey = [100, 105, 115];

        const addPageHeader = () => {
            doc.setFillColor(245, 248, 252);
            doc.rect(0, 0, pageWidth, 5, "F");
        };

        const checkPage = (space = 12) => {
            if (y + space > pageHeight - 18) {
                doc.addPage();
                addPageHeader();
                y = 22;
            }
        };

        addPageHeader();

        doc.setFont("helvetica", "bold");
        doc.setFontSize(22);
        doc.setTextColor(...navy);

        const nameLines = doc.splitTextToSize(
            data.fullName || "Professional Resume",
            maxWidth
        );

        nameLines.forEach((line) => {
            checkPage(12);
            doc.text(line, margin, y);
            y += 10;
        });

        const contact = [
            data.email,
            data.phone,
            data.location
        ].filter(Boolean).join(" | ");

        if (contact) {
            doc.setFont("helvetica", "normal");
            doc.setFontSize(9);
            doc.setTextColor(...grey);

            const contactLines = doc.splitTextToSize(
                contact,
                maxWidth
            );

            contactLines.forEach((line) => {
                checkPage(7);
                doc.text(line, margin, y);
                y += 6;
            });
        }

        y += 5;

        doc.setDrawColor(...navy);
        doc.setLineWidth(0.8);
        doc.line(margin, y, pageWidth - margin, y);
        y += 12;

        resumeSections.forEach(([heading, key]) => {
            const content = data[key];

            if (
                typeof content !== "string" ||
                !content.trim()
            ) return;

            checkPage(22);

            doc.setFont("helvetica", "bold");
            doc.setFontSize(11);
            doc.setTextColor(...navy);
            doc.text(heading, margin, y);

            y += 3;

            doc.setDrawColor(195, 205, 220);
            doc.setLineWidth(0.35);
            doc.line(margin, y, pageWidth - margin, y);

            y += 7;

            doc.setFont("helvetica", "normal");
            doc.setFontSize(10);
            doc.setTextColor(...dark);

            const paragraphs = content
                .split(/\n/)
                .filter((item) => item.trim());

            paragraphs.forEach((paragraph) => {
                const lines = doc.splitTextToSize(
                    paragraph.trim(),
                    maxWidth
                );

                lines.forEach((line) => {
                    checkPage(7);
                    doc.text(line, margin, y);
                    y += 6;
                });

                y += 1;
            });

            y += 6;
        });

        const totalPages = doc.internal.getNumberOfPages();

        for (let page = 1; page <= totalPages; page++) {
            doc.setPage(page);

            doc.setFont("helvetica", "normal");
            doc.setFontSize(8);
            doc.setTextColor(...grey);

            doc.text(
                `Page ${page} of ${totalPages}`,
                pageWidth / 2,
                pageHeight - 9,
                { align: "center" }
            );
        }

        doc.save("Professional_Resume.pdf");
    };

    // Preview section
    const renderPreviewSection = (heading, content) => {
        if (
            typeof content !== "string" ||
            !content.trim()
        ) return null;

        return (
            <div className="preview-section" key={heading}>
                <h3>{heading}</h3>

                <p style={{ whiteSpace: "pre-line" }}>
                    {content}
                </p>
            </div>
        );
    };

    // Login / Register
    if (!currentUser) {
        return showRegister ? (
            <Register
                onSwitch={() => setShowRegister(false)}
            />
        ) : (
            <Login
                onLogin={setCurrentUser}
                onSwitch={() => setShowRegister(true)}
            />
        );
    }

    const closeSidebar = () => setSidebarOpen(false);

    // Dashboard
    return (
        <div className="dashboard-layout">

            {/* Mobile overlay */}
            {sidebarOpen && (
                <div
                    className="sidebar-overlay"
                    onClick={closeSidebar}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`dashboard-sidebar ${
                    sidebarOpen ? "sidebar-open" : ""
                }`}
            >
                <div className="sidebar-brand">
                    <div className="brand-icon">
                        <i className="fa-solid fa-file-circle-check"></i>
                    </div>

                    <span>
                        Resume
                        <span className="brand-highlight">AI</span>
                    </span>

                    <button
                        className="sidebar-close"
                        onClick={closeSidebar}
                    >
                        ×
                    </button>
                </div>

                <div className="sidebar-menu">
                    <p className="sidebar-label">WORKSPACE</p>

                    <a href="#dashboard-home" onClick={closeSidebar}>
                        <span>▦</span> Dashboard
                    </a>

                    <a href="#upload" onClick={closeSidebar}>
                        <span>↑</span> Upload Resume
                    </a>

                    <a href="#results" onClick={closeSidebar}>
                        <span>◉</span> ATS Analysis
                    </a>

                    <a href="#job-match" onClick={closeSidebar}>
                        <span>✦</span> Job Matching
                    </a>

                    <a href="#history" onClick={closeSidebar}>
                        <span>▤</span> Resume History
                    </a>

                    <a href="#generator" onClick={closeSidebar}>
                        <span>✎</span> Resume Builder
                    </a>

                    <a href="#ai-assistant" onClick={closeSidebar}>
                        <span>🤖</span> AI Resume Assistant
                    </a>
                </div>

                <div className="sidebar-bottom">
                    <div className="sidebar-user">
                        <div className="user-avatar">
                            {userName.charAt(0).toUpperCase()}
                        </div>

                        <div className="sidebar-user-info">
                            <strong>{userName}</strong>
                            <small>ResumeAI Account</small>
                        </div>
                    </div>

                    <button
                        className="sidebar-logout"
                        onClick={handleLogout}
                    >
                        ⇥ Logout
                    </button>
                </div>
            </aside>

            {/* Main Area */}
            <main className="dashboard-main">

                {/* Topbar */}
                <header className="dashboard-topbar">
                    <button
                        className="mobile-menu-btn"
                        onClick={() => setSidebarOpen(true)}
                    >
                        ☰
                    </button>

                    <div>
                        <span className="topbar-small">
                            RESUMEAI WORKSPACE
                        </span>

                        <h2>Dashboard</h2>
                    </div>

                    <div className="topbar-profile">
                        <div className="profile-avatar">
                            {userName.charAt(0).toUpperCase()}
                        </div>

                        <span>{userName}</span>
                    </div>
                </header>
                    {/* Dashboard Home */}
                <section
                    className="dashboard-content"
                    id="dashboard-home"
                >
                    <div className="dashboard-welcome">
                        <div>
                            <span className="welcome-label">
                                YOUR CAREER WORKSPACE
                            </span>

                            <h1>Welcome back, {userName}!</h1>

                            <p>
                                Analyze your resume, improve your skills
                                and get ready for your next opportunity.
                            </p>
                        </div>

                        <div className="welcome-icon">✦</div>
                    </div>

                    {/* Database Statistics */}
                    <div className="dashboard-stats">

                        <div className="dashboard-stat-card">
                            <div className="stat-icon blue-icon">▤</div>

                            <div>
                                <p>Total Resumes</p>
                                <h2>{resumeHistory.length}</h2>
                                <small>Uploaded resumes</small>
                            </div>
                        </div>

                        <div className="dashboard-stat-card">
                            <div className="stat-icon purple-icon">✦</div>

                            <div>
                                <p>Average ATS Score</p>

                                <h2>
                                    {averageATS !== null
                                        ? `${averageATS}/100`
                                        : "--"}
                                </h2>

                                <small>Based on analyzed resumes</small>
                            </div>
                        </div>

                        <div className="dashboard-stat-card">
                            <div className="stat-icon green-icon">◉</div>

                            <div>
                                <p>Latest ATS Score</p>

                                <h2>
                                    {latestATS !== null
                                        ? `${latestATS}/100`
                                        : "--"}
                                </h2>

                                <small>Latest analysis</small>
                            </div>
                        </div>

                        <div className="dashboard-stat-card">
                            <div className="stat-icon blue-icon">✓</div>

                            <div>
                                <p>Skills Detected</p>
                                <h2>{skills.length}</h2>
                                <small>In current analysis</small>
                            </div>
                        </div>

                    </div>

                    {/* Upload and Quick Actions */}
                    <div className="dashboard-grid">

                        <div
                            className="dashboard-upload-card"
                            id="upload"
                        >
                            <div className="section-heading">
                                <div>
                                    <span className="section-eyebrow">
                                        GET STARTED
                                    </span>

                                    <h2>Upload Your Resume</h2>

                                    <p>
                                        Upload your PDF and get an AI-powered
                                        resume analysis.
                                    </p>
                                </div>

                                <div className="upload-icon">↑</div>
                            </div>

                            <div className="upload-drop-area">
                                <div className="upload-cloud">☁</div>

                                <h3>Choose your resume PDF</h3>

                                <p>
                                    Select a PDF file from your computer.
                                </p>

                                <input
                                    type="file"
                                    accept=".pdf"
                                    className="dashboard-file-input"
                                    onChange={(e) => {
                                        setFile(
                                            e.target.files[0] || null
                                        );
                                        resetAnalysis();
                                    }}
                                />

                                {file && (
                                    <p className="selected-file">
                                        Selected: {file.name}
                                    </p>
                                )}

                                <button
                                    className="dashboard-primary-btn"
                                    onClick={handleUpload}
                                    disabled={
                                        message === "Analyzing resume..."
                                    }
                                >
                                    {message === "Analyzing resume..."
                                        ? "Analyzing..."
                                        : "Analyze Resume →"}
                                </button>

                                {message && (
                                    <p className="dashboard-message">
                                        {message}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="dashboard-quick-card">
                            <span className="section-eyebrow">
                                QUICK ACCESS
                            </span>

                            <h2>Quick Actions</h2>

                            <a
                                href="#results"
                                className="quick-action"
                            >
                                <span className="quick-action-icon">
                                    ◉
                                </span>

                                <span>
                                    <strong>ATS Analysis</strong>
                                    <small>View resume score</small>
                                </span>

                                <b>→</b>
                            </a>

                            <a
                                href="#history"
                                className="quick-action"
                            >
                                <span className="quick-action-icon">
                                    ▤
                                </span>

                                <span>
                                    <strong>Resume History</strong>
                                    <small>View previous uploads</small>
                                </span>

                                <b>→</b>
                            </a>

                            <a
                                href="#generator"
                                className="quick-action"
                            >
                                <span className="quick-action-icon">
                                    ✎
                                </span>

                                <span>
                                    <strong>Resume Builder</strong>
                                    <small>Create a professional resume</small>
                                </span>

                                <b>→</b>
                            </a>

                        </div>

                    </div>

                    {/* ATS Results */}
                    <section
                        className="dashboard-section"
                        id="results"
                    >
                        <div className="dashboard-section-heading">
                            <div>
                                <span className="section-eyebrow">
                                    RESUME PERFORMANCE
                                </span>

                                <h2>Analysis Results</h2>
                            </div>
                        </div>

                        {!atsResult && !extractedText && (
                            <div className="empty-dashboard-card">
                                <span>📊</span>

                                <h3>No analysis available yet</h3>

                                <p>
                                    Upload your resume to see ATS score,
                                    detected skills and suggestions here.
                                </p>
                            </div>
                        )}

                        {atsResult && (
                            <div className="dashboard-result-card">
                                <h3>ATS Resume Score</h3>

                                <div className="dashboard-score">
                                    {atsResult.score}
                                    <small>/ 100</small>
                                </div>

                                <div className="ats-progress-track">
                                    <div
                                        className="ats-progress-fill"
                                        style={{
                                            width: `${atsResult.score}%`
                                        }}
                                    />
                                </div>

                                <p>{atsResult.message}</p>

                                <h3>Score Breakdown</h3>

                                <ul className="ats-breakdown">
                                    {Object.entries(
                                        atsResult.breakdown || {}
                                    ).map(([key, value]) => (
                                        <li key={key}>
                                            {key.replace(
                                                /([A-Z])/g,
                                                " $1"
                                            ).replace(
                                                /^./,
                                                (str) => str.toUpperCase()
                                            )}
                                            : {value}
                                        </li>
                                    ))}
                                </ul>

                                <div className="ats-recommendations">
                                    <h3>
                                        ATS Improvement Recommendations
                                    </h3>

                                    {atsResult.recommendations?.length > 0 ? (
                                        <ul>
                                            {atsResult.recommendations.map(
                                                (item, index) => (
                                                    <li key={index}>
                                                        {item}
                                                    </li>
                                                )
                                            )}
                                        </ul>
                                    ) : (
                                        <p>
                                            No missing sections were detected
                                            by this checklist.
                                        </p>
                                    )}
                                </div>

                                <p className="score-note">
                                    Note: This is an estimated checklist score,
                                    not an actual employer ATS score.
                                </p>
                            </div>
                        )}

                        {skills.length > 0 && (
                            <div className="dashboard-result-card">
                                <h3>Detected Skills</h3>

                                <div className="skills-list">
                                    {skills.map((skill, index) => (
                                        <span
                                            className="skill-tag"
                                            key={index}
                                        >
                                            {skill}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {suggestions.length > 0 && (
                            <div className="dashboard-result-card">
                                <h3>Resume Improvement Suggestions</h3>

                                <ul className="suggestions-list">
                                    {suggestions.map((item, index) => (
                                        <li key={index}>{item}</li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {extractedText && (
                            <div className="dashboard-result-card">
                                <h3>Extracted Resume Text</h3>

                                <pre className="extracted-text">
                                    {extractedText}
                                </pre>
                            </div>
                        )}
                    </section>

                    {/* Resume Generator */}
                    {extractedText && (
                        <section
                            className="dashboard-section"
                            id="generator"
                        >
                            <div className="dashboard-section-heading">
                                <div>
                                    <span className="section-eyebrow">
                                        CREATE YOUR RESUME
                                    </span>

                                    <h2>Resume Builder</h2>
                                </div>
                            </div>

                            <div className="dashboard-result-card">
                                <ResumeForm
                                    initialText={extractedText}
                                    onGenerate={handleGenerateResume}
                                />
                            </div>
                        </section>
                    )}

                    {/* Resume Preview */}
                    {generatedResume && (
                        <section className="dashboard-result-card">
                            <h2>Professional Resume Preview</h2>

                            <h3 className="preview-name">
                                {generatedResume.fullName || "Your Name"}
                            </h3>

                            <div className="preview-contact">
                                {[
                                    generatedResume.email,
                                    generatedResume.phone,
                                    generatedResume.location
                                ].filter(Boolean).join(" | ")}
                            </div>

                            {resumeSections.map(([heading, key]) =>
                                renderPreviewSection(
                                    heading,
                                    generatedResume[key]
                                )
                            )}

                            <button
                                className="dashboard-primary-btn"
                                onClick={handleDownloadPDF}
                            >
                                Download Resume PDF
                            </button>
                        </section>
                    )}
                                        {/* Job Description Matching */}
                    <section
                        className="dashboard-section"
                        id="job-match"
                    >
                        <div className="dashboard-section-heading">
                            <div>
                                <span className="section-eyebrow">
                                    CAREER OPPORTUNITY
                                </span>

                                <h2>Job Description Matching</h2>
                            </div>
                        </div>

                        <div className="dashboard-result-card">
                            <JobMatch resumes={resumeHistory} />
                        </div>
                    </section>

                    {/* Resume History */}
                    <section
                        className="dashboard-section"
                        id="history"
                    >
                        <div className="dashboard-section-heading">
                            <div>
                                <span className="section-eyebrow">
                                    YOUR SAVED DOCUMENTS
                                </span>

                                <h2>Resume History</h2>
                            </div>
                        </div>

                        <div className="dashboard-result-card">
                            <ResumeHistory
                                refreshTrigger={refreshTrigger}
                                onHistoryChange={setResumeHistory}
                            />
                        </div>
                    </section>

                    {/* AI Resume Assistant */}
                    <section
                        className="dashboard-section"
                        id="ai-assistant"
                    >
                        <AIResumeAssistant />
                    </section>

                    <footer className="dashboard-footer">
                        © 2026 ResumeAI | AI-Based Resume Analyzer
                    </footer>

                </section>
            </main>
        </div>
    );
}

export default App;
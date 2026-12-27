
import { useState } from "react";
import axiosInstance from "../api/axiosInstance";
import "./JobMatch.css";

function JobMatch({ resumes = [] }) {
    const [resumeId, setResumeId] = useState("");
    const [jobTitle, setJobTitle] = useState("");
    const [jobDescription, setJobDescription] = useState("");
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    const handleMatch = async (e) => {
        e.preventDefault();

        if (!resumeId || !jobDescription.trim()) {
            setMessage("Please select a resume and enter Job Description.");
            return;
        }

        try {
            setLoading(true);
            setMessage("");
            setResult(null);

            const response = await axiosInstance.post(
                "/api/job-match",
                {
                    resumeId,
                    jobTitle,
                    jobDescription
                }
            );

            setResult(response.data.result);
            setMessage("Job matching completed successfully!");

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Job matching failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="job-match-container">
            <div className="job-match-header">
                <h2>AI Job Description Matching</h2>
                <p>Compare your resume with your dream job.</p>
            </div>

            <form onSubmit={handleMatch} className="job-match-form">

                <label>Select Resume</label>
                <select
                    value={resumeId}
                    onChange={(e) => setResumeId(e.target.value)}
                    required
                >
                    <option value="">Select Resume</option>

                    {resumes.map((resume) => (
                        <option
                            key={resume.resumeId}
                            value={resume.resumeId}
                        >
                            {resume.fileName}
                        </option>
                    ))}
                </select>

                <label>Job Title</label>
                <input
                    type="text"
                    placeholder="Example: Python Developer"
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                />

                <label>Job Description</label>
                <textarea
                    rows="8"
                    placeholder="Paste Job Description here..."
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    required
                />

                <button type="submit" disabled={loading}>
                    {loading ? "Analyzing..." : "Analyze Job Match"}
                </button>
            </form>

            {message && <p className="job-match-message">{message}</p>}

            {result && (
                <div className="job-match-result">

                    <h2>Job Match Result</h2>

                    <div className="job-match-score">
                        <span>{result.matchScore}%</span>
                        <p>Resume Match Score</p>
                    </div>

                    <h3>Matching Skills</h3>

                    {result.matchingSkills.length > 0 ? (
                        <div className="job-skill-list">
                            {result.matchingSkills.map((skill) => (
                                <span key={skill}>{skill}</span>
                            ))}
                        </div>
                    ) : (
                        <p>No matching skills detected.</p>
                    )}

                    <h3>Missing Skills</h3>

                    {result.missingSkills.length > 0 ? (
                        <div className="job-skill-list missing">
                            {result.missingSkills.map((skill) => (
                                <span key={skill}>{skill}</span>
                            ))}
                        </div>
                    ) : (
                        <p>No missing skills detected.</p>
                    )}

                    <h3>Recommendations</h3>

                    <ul>
                        {result.recommendations.map((item, index) => (
                            <li key={index}>{item}</li>
                        ))}
                    </ul>

                </div>
            )}
        </div>
    );
}

export default JobMatch;

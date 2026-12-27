
import { useEffect, useState } from "react";
import axiosInstance from "../api/axiosInstance";

function ResumeHistory({ refreshTrigger, onHistoryChange }) {
    const [history, setHistory] = useState([]);
    const [message, setMessage] = useState("Loading history...");
    const [selectedResume, setSelectedResume] = useState(null);
    const [deletingId, setDeletingId] = useState(null);

    const fetchHistory = async () => {
        try {
            const response = await axiosInstance.get(
                "/api/resume/history"
            );

            const historyData = response.data.history || [];

            setHistory(historyData);

            // Send database history to Dashboard
            if (onHistoryChange) {
                onHistoryChange(historyData);
            }

            setMessage(
                historyData.length === 0
                    ? "No resume history found."
                    : ""
            );
        } catch (error) {
            console.error("History Error:", error);
            setMessage("Failed to load resume history.");
        }
    };

    useEffect(() => {
        fetchHistory();
    }, [refreshTrigger]);

    const handleDelete = async (resumeId) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this resume?"
        );

        if (!confirmDelete) return;

        try {
            setDeletingId(resumeId);

            const response = await axiosInstance.delete(
                `/api/resume/history/${resumeId}`
            );

            setMessage(response.data.message);

            if (selectedResume?.resumeId === resumeId) {
                setSelectedResume(null);
            }

            await fetchHistory();

        } catch (error) {
            console.error("Delete Error:", error);

            setMessage(
                error.response?.data?.message ||
                "Failed to delete resume."
            );
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <div className="resume-history">
            <h2>Resume History</h2>

            {message && <p>{message}</p>}

            {history.map((item) => (
                <div
                    className="history-card"
                    key={item.resumeId}
                >
                    <h3>{item.fileName}</h3>

                    <p>
                        <strong>ATS Score:</strong>{" "}
                        {item.atsScore !== null &&
                        item.atsScore !== undefined
                            ? `${item.atsScore} / 100`
                            : "Not analyzed"}
                    </p>

                    <p>
                        <strong>Uploaded:</strong>{" "}
                        {new Date(item.uploadedAt).toLocaleString()}
                    </p>

                    {item.analyzedAt && (
                        <p>
                            <strong>Analyzed:</strong>{" "}
                            {new Date(item.analyzedAt).toLocaleString()}
                        </p>
                    )}

                    <button
                        type="button"
                        onClick={() => setSelectedResume(item)}
                    >
                        View Details
                    </button>

                    <button
                        type="button"
                        onClick={() => handleDelete(item.resumeId)}
                        disabled={deletingId === item.resumeId}
                    >
                        {deletingId === item.resumeId
                            ? "Deleting..."
                            : "Delete"}
                    </button>
                </div>
            ))}

            {selectedResume && (
                <div className="history-details">
                    <h2>Resume Details</h2>

                    <h3>{selectedResume.fileName}</h3>

                    <p>
                        <strong>ATS Score:</strong>{" "}
                        {selectedResume.atsScore !== null &&
                        selectedResume.atsScore !== undefined
                            ? `${selectedResume.atsScore} / 100`
                            : "Not analyzed"}
                    </p>

                    <h3>Improvement Suggestions</h3>

                    {selectedResume.suggestions ? (
                        <pre>
                            {(() => {
                                try {
                                    const suggestions =
                                        JSON.parse(selectedResume.suggestions);

                                    return Array.isArray(suggestions)
                                        ? suggestions.join("\n")
                                        : selectedResume.suggestions;
                                } catch {
                                    return selectedResume.suggestions;
                                }
                            })()}
                        </pre>
                    ) : (
                        <p>No suggestions available.</p>
                    )}

                    <h3>Extracted Resume Text</h3>

                    <pre>
                        {selectedResume.extractedText ||
                            "No extracted text available."}
                    </pre>

                    <button
                        type="button"
                        onClick={() => setSelectedResume(null)}
                    >
                        Close
                    </button>
                </div>
            )}
        </div>
    );
}

export default ResumeHistory;

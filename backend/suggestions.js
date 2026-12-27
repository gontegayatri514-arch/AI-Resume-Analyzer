
function generateSuggestions(resumeText) {
    const text = resumeText.toLowerCase();

    const suggestions = [];

    // Career Objective Check
    if (
        !text.includes("career objective") &&
        !text.includes("professional summary")
    ) {
        suggestions.push(
            "Add a clear Career Objective or Professional Summary."
        );
    }

    // Project Details Check
    if (
        !text.includes("project description") &&
        !text.includes("project details")
    ) {
        suggestions.push(
            "Add detailed information about your projects."
        );
    }

    // Technical Skills Check
    if (
        !text.includes("technical skills") &&
        !text.includes("skills")
    ) {
        suggestions.push(
            "Add a separate Technical Skills section."
        );
    }

    // Internship / Experience Check
    if (
        !text.includes("internship") &&
        !text.includes("experience")
    ) {
        suggestions.push(
            "Add your internship or work experience if available."
        );
    }

    // Certification Check
    if (!text.includes("certification")) {
        suggestions.push(
            "Add relevant certifications or completed courses if available."
        );
    }

    // Default Suggestion
    suggestions.push(
        "Check your resume for spelling and grammar mistakes."
    );

    return suggestions;
}

module.exports = generateSuggestions;

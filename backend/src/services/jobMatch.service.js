
const calculateJobMatch = (resumeText, jobDescription) => {
    if (!resumeText || !jobDescription) {
        throw new Error("Resume text and Job Description are required");
    }

    const normalizeText = (text) =>
        text.toLowerCase().replace(/[^a-z0-9+#.\s]/g, " ");

    const resume = normalizeText(resumeText);
    const job = normalizeText(jobDescription);

    const skillKeywords = [
        "javascript", "react", "node.js", "express",
        "python", "java", "c++", "html", "css",
        "mysql", "mongodb", "sql", "git",
        "machine learning", "artificial intelligence",
        "data analysis", "communication",
        "problem solving", "api", "rest api",
        "typescript", "aws", "docker"
    ];

    const requiredSkills = skillKeywords.filter(skill =>
        job.includes(skill)
    );

    const matchingSkills = requiredSkills.filter(skill =>
        resume.includes(skill)
    );

    const missingSkills = requiredSkills.filter(skill =>
        !resume.includes(skill)
    );

    const matchScore = requiredSkills.length === 0
        ? 0
        : Math.round(
            (matchingSkills.length / requiredSkills.length) * 100
        );

    const recommendations = missingSkills.map(skill =>
        `Consider learning or gaining experience in ${skill}.`
    );

    if (requiredSkills.length === 0) {
        recommendations.push(
            "No supported skills were detected in the Job Description. Add specific technical or professional skills."
        );
    }

    return {
        matchScore,
        matchingSkills,
        missingSkills,
        recommendations,
        totalRequiredSkills: requiredSkills.length,
        message: "Job matching analysis completed"
    };
};

module.exports = calculateJobMatch;

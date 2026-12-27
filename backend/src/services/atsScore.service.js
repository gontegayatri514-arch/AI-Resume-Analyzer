
function calculateATSScore(resumeText) {
    const text = resumeText.toLowerCase();

    const breakdown = {
        contactInformation: 0,
        careerObjective: 0,
        education: 0,
        technicalSkills: 0,
        projects: 0,
        experience: 0,
        certifications: 0
    };

    const recommendations = [];

    if (text.includes("@")) {
        breakdown.contactInformation += 5;
    } else {
        recommendations.push("Add a valid email address.");
    }

    if (text.includes("phone") ||
        text.includes("mobile") ||
        /\b[6-9]\d{9}\b/.test(text)) {
        breakdown.contactInformation += 5;
    } else {
        recommendations.push("Add your contact number.");
    }

    if (
        text.includes("career objective") ||
        text.includes("professional summary") ||
        text.includes("profile summary")
    ) {
        breakdown.careerObjective = 15;
    } else {
        recommendations.push("Add a professional summary or career objective.");
    }

    if (
        text.includes("education") ||
        text.includes("qualification")
    ) {
        breakdown.education = 15;
    } else {
        recommendations.push("Add your educational qualifications.");
    }

    if (
        text.includes("technical skills") ||
        text.includes("skills") ||
        text.includes("programming languages")
    ) {
        breakdown.technicalSkills = 20;
    } else {
        recommendations.push("Add your relevant technical skills.");
    }

    if (text.includes("project")) {
        breakdown.projects = 15;
    } else {
        recommendations.push("Include your academic or personal projects.");
    }

    if (
        text.includes("experience") ||
        text.includes("internship")
    ) {
        breakdown.experience = 10;
    } else {
        recommendations.push("Add internship or work experience, if available.");
    }

    if (
        text.includes("certification") ||
        text.includes("certificate")
    ) {
        breakdown.certifications = 10;
    } else {
        recommendations.push("Add relevant certifications, if available.");
    }

    const rawScore = Object.values(breakdown).reduce(
        (total, value) => total + value,
        0
    );

    const score = Math.round((rawScore / 95) * 100);

    return {
        score,
        rawScore,
        maxScore: 95,
        breakdown,
        recommendations,
        message: "ATS score calculated successfully"
    };
}

module.exports = calculateATSScore;

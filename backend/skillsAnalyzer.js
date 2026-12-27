
function analyzeSkills(resumeText) {
    const skillsList = [
        "Java",
        "Python",
        "C",
        "C++",
        "HTML",
        "CSS",
        "JavaScript",
        "SQL",
        "React",
        "Node.js",
        "MongoDB",
        "MySQL",
        "Linux",
        "Windows"
    ];

    const detectedSkills = skillsList.filter(skill => {
        const regex = new RegExp(
            `\\b${skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`,
            "i"
        );

        return regex.test(resumeText);
    });

    return detectedSkills;
}

module.exports = analyzeSkills;


import { useEffect, useState } from "react";

const emptyForm = {
  fullName: "",
  email: "",
  phone: "",
  location: "",
  summary: "",
  skills: "",
  education: "",
  experience: "",
  projects: "",
  certifications: "",
  achievements: ""
};

function normalizeHeading(line) {
  return line
    .toLowerCase()
    .replace(/^[•\-*]\s*/, "")
    .replace(/[:\-]/g, "")
    .trim();
}

function getSection(line) {
  const heading = normalizeHeading(line);

  if (
    /^(career objective|professional summary|profile summary|objective|about me)$/.test(heading)
  ) return "summary";

  if (
    /^(technical skills|skills|programming languages|technical expertise|interpersonal skills)$/.test(heading)
  ) return "skills";

  if (
    /^(education|educational qualification|academic qualification|qualification)$/.test(heading)
  ) return "education";

  if (
    /^(experience|experiences|work experience|professional experience|internship)$/.test(heading)
  ) return "experience";

  if (
    /^(projects|academic projects|personal projects|project details)$/.test(heading)
  ) return "projects";

  if (
    /^(certification|certifications|certificate|certificates|courses)$/.test(heading)
  ) return "certifications";

  if (
    /^(achievements|awards|accomplishments|extra curricular activities|extra curricular activities & achievements)$/.test(heading)
  ) return "achievements";

  return null;
}

function parseResumeText(text) {
  const data = { ...emptyForm };

  const lines = text
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(Boolean);

  const email = text.match(
    /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i
  );

  const phone = text.match(
    /(?:\+91[\s-]?)?[6-9]\d{9}\b/
  );

  if (email) data.email = email[0];
  if (phone) data.phone = phone[0];

  // Avoid guessing institution names as the person's name.
  const nameLine = lines.find(line =>
    /^name\s*:/i.test(line)
  );

  if (nameLine) {
    data.fullName = nameLine.replace(/^name\s*:/i, "").trim();
  }

  let currentSection = null;

  lines.forEach(line => {
    const section = getSection(line);

    if (section) {
      currentSection = section;
      return;
    }

    // Ignore personal and declaration information.
    const heading = normalizeHeading(line);

    if (
      /^(personal information|personal details|declaration|personal profile)$/.test(heading)
    ) {
      currentSection = null;
      return;
    }

    if (
      line.includes("@") ||
      /(?:\+91[\s-]?)?[6-9]\d{9}\b/.test(line) ||
      /^name\s*:/i.test(line)
    ) {
      return;
    }

    if (currentSection) {
      data[currentSection] +=
        (data[currentSection] ? "\n" : "") + line;
    }
  });

  return data;
}

function ResumeForm({ initialText = "", onGenerate }) {
  const [formData, setFormData] = useState(emptyForm);

  useEffect(() => {
    if (initialText) {
      setFormData(parseResumeText(initialText));
    }
  }, [initialText]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData(previous => ({
      ...previous,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onGenerate(formData);
  };

  const fields = [
    ["fullName", "Full Name"],
    ["email", "Email"],
    ["phone", "Phone"],
    ["location", "Location"],
    ["summary", "Professional Summary"],
    ["skills", "Technical Skills"],
    ["education", "Education"],
    ["experience", "Internship / Experience"],
    ["projects", "Academic Projects"],
    ["certifications", "Certifications"],
    ["achievements", "Achievements"]
  ];

  return (
    <div className="resume-form">
      <h2>Professional Resume Converter</h2>

      <p>
        Your resume details are organized below.
        Review and edit all information before generating.
      </p>

      <form onSubmit={handleSubmit}>
        {fields.map(([name, label]) => (
          <div className="form-group" key={name}>
            <label htmlFor={name}>{label}</label>

            {[
              "summary",
              "skills",
              "education",
              "experience",
              "projects",
              "certifications",
              "achievements"
            ].includes(name) ? (
              <textarea
                id={name}
                name={name}
                value={formData[name]}
                onChange={handleChange}
                rows="4"
                placeholder={`Enter ${label}`}
              />
            ) : (
              <input
                id={name}
                type="text"
                name={name}
                value={formData[name]}
                onChange={handleChange}
                placeholder={`Enter ${label}`}
              />
            )}
          </div>
        ))}

        <button type="submit">
          Generate Professional Resume
        </button>
      </form>

      {initialText && (
        <details>
          <summary>View Original Extracted Resume Text</summary>
          <pre>{initialText}</pre>
        </details>
      )}
    </div>
  );
}

export default ResumeForm;

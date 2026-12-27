
const extractPDFText = require("../../pdfExtractor");

const extractResumeText = async (filePath) => {
    const extractedText = await extractPDFText(filePath);

    return extractedText;
};

module.exports = extractResumeText;

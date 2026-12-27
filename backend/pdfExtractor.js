const fs = require("fs");
const { PDFParse } = require("pdf-parse");

async function extractPDFText(filePath) {
    try {
        const dataBuffer = fs.readFileSync(filePath);

        const parser = new PDFParse({
            data: dataBuffer
        });

        const result = await parser.getText();

        await parser.destroy();

        return result.text;

    } catch (error) {
        console.log("PDF Extraction Error:", error.message);
        throw error;
    }
}

module.exports = extractPDFText;
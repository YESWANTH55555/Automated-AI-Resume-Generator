const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');

/**
 * Parses PDF buffer into plain text.
 * @param {Buffer} buffer 
 * @returns {Promise<string>}
 */
const parsePDF = async (buffer) => {
  try {
    const data = await pdfParse(buffer);
    return data.text || '';
  } catch (error) {
    console.error('PDF parsing error:', error);
    throw new Error('Failed to parse PDF file. Ensure the document is not corrupted.');
  }
};

/**
 * Parses DOCX buffer into plain text.
 * @param {Buffer} buffer 
 * @returns {Promise<string>}
 */
const parseDOCX = async (buffer) => {
  try {
    const result = await mammoth.extractRawText({ buffer });
    return result.value || '';
  } catch (error) {
    console.error('DOCX parsing error:', error);
    throw new Error('Failed to parse DOCX file. Ensure the document is not corrupted.');
  }
};

module.exports = {
  parsePDF,
  parseDOCX
};

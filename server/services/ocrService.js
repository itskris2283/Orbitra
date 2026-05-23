const fs = require('fs');
const path = require('path');

/**
 * OCR Service - Extracts raw text from uploaded files.
 * Supports: PDF (via pdf-parse), Images (via tesseract.js)
 */

/**
 * Extract text from a PDF file using pdf-parse.
 * @param {string} filePath - Absolute path to the PDF file
 * @returns {Promise<string>} - Extracted raw text
 */
const extractTextFromPDF = async (filePath) => {
  try {
    // Dynamically require pdf-parse to avoid test file issues
    const pdfParse = require('pdf-parse');
    const dataBuffer = fs.readFileSync(filePath);
    const data = await pdfParse(dataBuffer);
    return data.text || '';
  } catch (error) {
    console.error('PDF extraction error:', error.message);
    throw new Error(`Failed to extract text from PDF: ${error.message}`);
  }
};

/**
 * Extract text from an image using Tesseract.js OCR.
 * @param {string} filePath - Absolute path to the image file
 * @returns {Promise<string>} - Extracted raw text
 */
const extractTextFromImage = async (filePath) => {
  try {
    const Tesseract = require('tesseract.js');
    const {
      data: { text },
    } = await Tesseract.recognize(filePath, 'eng', {
      logger: (m) => {
        // Optional: log OCR progress
        if (process.env.NODE_ENV === 'development' && m.status) {
          process.stdout.write(`\r🔍 OCR: ${m.status} (${Math.round((m.progress || 0) * 100)}%)`);
        }
      },
    });
    if (process.env.NODE_ENV === 'development') console.log(''); // newline after progress
    return text || '';
  } catch (error) {
    console.error('Image OCR error:', error.message);
    throw new Error(`Failed to extract text from image: ${error.message}`);
  }
};

/**
 * Main OCR dispatcher — detects file type and routes to the correct extractor.
 * @param {string} filePath - Absolute path to the uploaded file
 * @param {string} mimetype - File's MIME type
 * @returns {Promise<string>} - Extracted raw text
 */
const extractText = async (filePath, mimetype) => {
  const ext = path.extname(filePath).toLowerCase();

  if (mimetype === 'application/pdf' || ext === '.pdf') {
    console.log('📄 Extracting text from PDF...');
    return await extractTextFromPDF(filePath);
  } else if (
    mimetype.startsWith('image/') ||
    ['.png', '.jpg', '.jpeg'].includes(ext)
  ) {
    console.log('🖼️  Extracting text from image via OCR...');
    return await extractTextFromImage(filePath);
  } else {
    throw new Error(`Unsupported file type: ${mimetype}`);
  }
};

module.exports = { extractText };

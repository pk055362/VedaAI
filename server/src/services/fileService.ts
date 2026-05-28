import mammoth from 'mammoth';
import { cleanExtractedText } from '../utils/textCleaner';

// Use require to avoid pdf-parse test-file loading issue
// eslint-disable-next-line @typescript-eslint/no-require-imports
const pdfParse = require('pdf-parse');

export async function extractTextFromFile(
  buffer: Buffer,
  mimetype: string,
  originalname: string
): Promise<string> {
  let rawText = '';

  if (mimetype === 'application/pdf') {
    const data = await pdfParse(buffer);
    rawText = data.text;
  } else if (
    mimetype ===
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    mimetype === 'application/msword'
  ) {
    const result = await mammoth.extractRawText({ buffer });
    rawText = result.value;
  } else if (mimetype === 'text/plain') {
    rawText = buffer.toString('utf-8');
  } else if (mimetype.startsWith('image/')) {
    throw new Error(
      'Image files are not supported yet. Please upload a PDF, DOCX, or TXT file.'
    );
  } else {
    throw new Error(
      `Unsupported file type: ${originalname}. Please upload PDF, DOCX, or TXT.`
    );
  }

  if (!rawText || rawText.trim().length < 30) {
    throw new Error(
      'Could not extract enough text from the file. Please ensure the file has readable text content.'
    );
  }

  return cleanExtractedText(rawText);
}

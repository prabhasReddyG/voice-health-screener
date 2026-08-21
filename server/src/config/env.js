import dotenv from 'dotenv';
dotenv.config();

export const PORT = process.env.PORT || 5000;
export const GROQ_API_KEY = process.env.GROQ_API_KEY;
export const GEMINI_API_KEY = process.env.GEMINI_API_KEY; // Added Gemini Key

if (!GROQ_API_KEY || !GEMINI_API_KEY) {
  console.warn('⚠️ WARNING: Missing API Keys in .env file.');
}
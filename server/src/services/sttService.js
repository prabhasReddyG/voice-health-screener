import Groq, { toFile } from 'groq-sdk';
import { GROQ_API_KEY } from '../config/env.js';

const groq = new Groq({ apiKey: GROQ_API_KEY });

export async function transcribeAudio(audioBuffer) {
  try {
    const file = await toFile(audioBuffer, 'audio.webm', { type: 'audio/webm' }); 
    const transcription = await groq.audio.transcriptions.create({
      file,
      model: 'whisper-large-v3-turbo',
      response_format: 'json',
    });
    return transcription.text?.trim() || '';
  } catch (error) {
    console.error('STT Error:', error.message);
    throw error;
  }
}
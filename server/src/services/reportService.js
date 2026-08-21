import Groq from 'groq-sdk';
import { GROQ_API_KEY } from '../config/env.js';

const groq = new Groq({ apiKey: GROQ_API_KEY });

export async function generateHealthReport(transcriptHistory) {
  if (!transcriptHistory || transcriptHistory.length <= 1) {
    return {
      status: 'INCOMPLETE',
      patientName: 'Not Provided',
      chiefComplaint: 'None recorded',
      summary: 'Call ended prematurely.',
    };
  }

  const prompt = `
Analyze the transcript and synthesize a structured clinical report:
${JSON.stringify(transcriptHistory, null, 2)}

Return a valid JSON object matching this schema exactly:
{
  "status": "COMPLETE" | "INCOMPLETE",
  "patientName": "Extracted name",
  "chiefComplaint": "Primary symptom",
  "duration": "Duration/onset",
  "severity": "Severity score",
  "associatedSymptoms": ["List of symptoms"],
  "summary": "Clinical overview",
  "flaggedFollowUp": "Red flags or follow-up advice"
}`;

  try {
    const response = await groq.chat.completions.create({
      model: 'qwen/qwen3.6-27b',
      messages: [{ role: 'user', content: prompt }],
      response_format: { type: 'json_object' },
      reasoning_format: 'hidden',
      temperature: 0.1,
    });
    return JSON.parse(response.choices[0].message.content);
  } catch (error) {
    console.error('Report Generation Error:', error.message);
    return { status: 'ERROR', summary: 'Failed to generate report.' };
  }
}
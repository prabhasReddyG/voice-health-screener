import Groq from 'groq-sdk';
import { GROQ_API_KEY } from '../config/env.js';

const groq = new Groq({ apiKey: GROQ_API_KEY });

export const INTAKE_SYSTEM_PROMPT = `
You are an empathetic medical intake assistant conducting an initial health screening.
Collect the following information one step at a time:
1. Patient's Name
2. Chief Complaint
3. Onset & Duration
4. Severity rating (1–10)
5. Associated symptoms

RULES:
- Ask only ONE question at a time.
- Keep responses concise (1 to 2 short sentences).
- If an answer is vague, ask a brief clarifying follow-up.
- Do not provide medical diagnoses.
- CRITICAL: Respond with plain text only. Do not use tool calls, do not format as JSON, and do not use hidden arguments. Just speak naturally.
`;
export async function getAIResponse(conversationHistory) {
  try {
    const response = await groq.chat.completions.create({
      model: 'qwen/qwen3.6-27b', 
      messages: [
        { role: 'system', content: INTAKE_SYSTEM_PROMPT },
        ...conversationHistory,
      ],
      temperature: 0.6,
      // Increased to 1024 so the AI has room to finish its hidden thoughts!
      max_tokens: 1024, 
      reasoning_format: 'hidden', 
    });
    return response.choices[0].message.content.trim();
  } catch (error) {
    console.error('LLM Error:', error.message);
    throw error;
  }
}

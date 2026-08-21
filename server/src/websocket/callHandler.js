import { WebSocketServer } from 'ws';
import { transcribeAudio } from '../services/sttService.js';
import { getAIResponse } from '../services/llmService.js';
import { generateHealthReport } from '../services/reportService.js';

export function setupCallWebSocket(server) {
  const wss = new WebSocketServer({ server });

  wss.on('connection', (ws) => {
    const session = { transcriptHistory: [], isProcessing: false };

    ws.on('message', async (message) => {
      try {
        const payload = JSON.parse(message.toString());

        switch (payload.event) {
          case 'START_CALL': {
            session.transcriptHistory = [];
            const greeting = "Hello! I'm your AI health assistant. May I please have your name to begin?";
            session.transcriptHistory.push({ role: 'assistant', content: greeting });
            ws.send(JSON.stringify({ event: 'AGENT_RESPONSE', text: greeting }));
            break;
          }

          case 'USER_AUDIO': {
            if (session.isProcessing) return;
            session.isProcessing = true;

            const audioBuffer = Buffer.from(payload.audioBase64, 'base64');

            // Safety guard: skip if audio buffer is too small (< 1KB)
            if (audioBuffer.length < 1000) {
              ws.send(JSON.stringify({
                event: 'AGENT_RESPONSE',
                text: "I didn't catch that. Please hold the button while you speak.",
              }));
              session.isProcessing = false;
              return;
            }

            ws.send(JSON.stringify({ event: 'STATUS', status: 'TRANSCRIBING' }));

            let userText = '';
            try {
              userText = await transcribeAudio(audioBuffer);
            } catch (sttErr) {
              console.warn('STT failed on audio payload:', sttErr.message);
              ws.send(JSON.stringify({
                event: 'AGENT_RESPONSE',
                text: "I couldn't hear that clearly. Could you please repeat?",
              }));
              session.isProcessing = false;
              return;
            }

            const cleanedText = userText.toLowerCase().replace(/[^a-z]/g, '');
            if (!userText || cleanedText === 'thankyou' || cleanedText === 'thanksforwatching') {
              ws.send(JSON.stringify({
                event: 'AGENT_RESPONSE',
                text: "I couldn't hear that clearly. Could you please repeat?",
              }));
              session.isProcessing = false;
              return;
            }

            ws.send(JSON.stringify({ event: 'USER_TEXT', text: userText }));
            session.transcriptHistory.push({ role: 'user', content: userText });

            ws.send(JSON.stringify({ event: 'STATUS', status: 'THINKING' }));
            const agentReplyText = await getAIResponse(session.transcriptHistory);
            session.transcriptHistory.push({ role: 'assistant', content: agentReplyText });

            ws.send(JSON.stringify({ event: 'AGENT_RESPONSE', text: agentReplyText }));
            session.isProcessing = false;
            break;
          }

          case 'END_CALL': {
            ws.send(JSON.stringify({ event: 'STATUS', status: 'GENERATING_REPORT' }));
            const report = await generateHealthReport(session.transcriptHistory);
            ws.send(JSON.stringify({ event: 'FINAL_REPORT', report }));
            break;
          }
        }
      } catch (err) {
        console.error('Call Handler Error:', err);
        session.isProcessing = false;
        ws.send(JSON.stringify({ event: 'ERROR', message: 'Voice processing failed.' }));
      }
    });
  });
}
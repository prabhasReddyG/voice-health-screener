import React, { useState, useRef } from 'react';
import CallControls from './components/CallControls';
import Transcript from './components/Transcript';
import HealthReport from './components/HealthReport';

export default function App() {
  const [isCallActive, setIsCallActive] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [status, setStatus] = useState('Idle');
  const [messages, setMessages] = useState([]);
  const [report, setReport] = useState(null);

  const socketRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const recordingStartTimeRef = useRef(0);

  const speakText = (text) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel(); 
    const utterance = new SpeechSynthesisUtterance(text);
    const isHindi = /[\u0900-\u097F]/.test(text);
    utterance.lang = isHindi ? 'hi-IN' : 'en-US';
    
    utterance.onstart = () => setStatus('Speaking');
    utterance.onend = () => setStatus('Ready');
    window.speechSynthesis.speak(utterance);
  };

  const connectWebSocket = () => {
    const ws = new WebSocket('https://voice-screener-backend.onrender.com');
    socketRef.current = ws;

    ws.onopen = () => {
      setStatus('Connected');
      ws.send(JSON.stringify({ event: 'START_CALL' }));
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      switch (data.event) {
        case 'STATUS': setStatus(data.status); break;
        case 'USER_TEXT': setMessages((prev) => [...prev, { role: 'user', text: data.text }]); break;
        case 'AGENT_RESPONSE': 
          setMessages((prev) => [...prev, { role: 'assistant', text: data.text }]); 
          speakText(data.text); 
          break;
        case 'FINAL_REPORT': 
          setReport(data.report); 
          setStatus('Report Generated'); 
          setIsCallActive(false); 
          break;
        case 'ERROR':
          setStatus('Error: ' + data.message);
          break;
      }
    };
    ws.onclose = () => setStatus('Disconnected');
  };

  const startCall = () => {
    setMessages([]);
    setReport(null);
    setIsCallActive(true);
    connectWebSocket();
  };

  const endCall = () => {
    window.speechSynthesis?.cancel();
    if (socketRef.current) socketRef.current.send(JSON.stringify({ event: 'END_CALL' }));
  };
  const startSpeech = async () => {
    if (!isCallActive) return;
    window.speechSynthesis?.cancel();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];
      recordingStartTimeRef.current = Date.now();

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) audioChunksRef.current.push(event.data);
      };

      // FIX: Removed the (100) timeslice so it records one clean, uncorrupted file
      mediaRecorder.start();
      setIsRecording(true);
      setStatus('Listening...');
    } catch (err) {
      console.error('Mic Access Error:', err);
    }
  };
  
  const stopSpeech = () => {
    if (mediaRecorderRef.current && isRecording) {
      const duration = Date.now() - recordingStartTimeRef.current;

      mediaRecorderRef.current.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        
        // Guard: Reject audio if button was held for less than 400ms or file is empty
        if (duration < 400 || audioBlob.size < 1000) {
          setStatus('Hold the button to speak');
          mediaRecorderRef.current.stream.getTracks().forEach((t) => t.stop());
          return;
        }

        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = () => {
          const base64Audio = reader.result.split(',')[1];
          if (socketRef.current) {
            socketRef.current.send(JSON.stringify({ event: 'USER_AUDIO', audioBase64: base64Audio }));
          }
        };
        mediaRecorderRef.current.stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  return (
    <div className="container">
      <CallControls
        isCallActive={isCallActive}
        isRecording={isRecording}
        status={status}
        onStartCall={startCall}
        onEndCall={endCall}
        onStartSpeech={startSpeech}
        onStopSpeech={stopSpeech}
      />
      <Transcript messages={messages} />
      <HealthReport report={report} />
    </div>
  );
}
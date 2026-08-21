import React, { useEffect, useRef } from 'react';

export default function Transcript({ messages }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="card" style={{ height: '300px', overflowY: 'auto' }}>
      <h3 style={{ marginTop: 0 }}>Live Transcript</h3>
      {messages.length === 0 ? (
        <p style={{ color: '#94a3b8' }}>Start the call to begin conversation...</p>
      ) : (
        messages.map((msg, index) => (
          <div
            key={index}
            style={{
              margin: '0.5rem 0',
              padding: '0.75rem',
              borderRadius: '8px',
              backgroundColor: msg.role === 'user' ? '#eff6ff' : '#f1f5f9',
              alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
            }}
          >
            <strong>{msg.role === 'user' ? 'You: ' : 'Assistant: '}</strong>
            <span>{msg.text}</span>
          </div>
        ))
      )}
      <div ref={bottomRef} />
    </div>
  );
}
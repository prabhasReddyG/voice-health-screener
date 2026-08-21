import React from 'react';
import { PhoneCall, PhoneOff, Mic, MicOff } from 'lucide-react';

export default function CallControls({
  isCallActive,
  isRecording,
  status,
  onStartCall,
  onEndCall,
  onStartSpeech,
  onStopSpeech,
}) {
  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <div>
          <h2 style={{ margin: 0 }}>Voice Health Screening</h2>
          <span style={{ fontSize: '0.875rem', color: '#64748b' }}>Status: {status}</span>
        </div>

        {!isCallActive ? (
          <button className="btn btn-primary" onClick={onStartCall}>
            <PhoneCall size={18} /> Start Call
          </button>
        ) : (
          <button className="btn btn-danger" onClick={onEndCall}>
            <PhoneOff size={18} /> End Call
          </button>
        )}
      </div>

      {isCallActive && (
        <div style={{ marginTop: '1rem' }}>
          <button
            className={`btn btn-speak ${isRecording ? 'recording' : ''}`}
            onMouseDown={onStartSpeech}
            onMouseUp={onStopSpeech}
            onTouchStart={onStartSpeech}
            onTouchEnd={onStopSpeech}
          >
            {isRecording ? <Mic size={20} /> : <MicOff size={20} />}
            {isRecording ? 'Listening... Release when done' : 'Hold to Speak (Push-to-Talk)'}
          </button>
        </div>
      )}
    </div>
  );
}
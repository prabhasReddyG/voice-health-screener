import React from 'react';
import { FileText, AlertTriangle } from 'lucide-react';

export default function HealthReport({ report }) {
  if (!report) return null;

  return (
    <div className="card" style={{ borderLeft: '4px solid #2563eb' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
        <FileText size={22} color="#2563eb" />
        <h3 style={{ margin: 0 }}>Clinical Intake Summary</h3>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
        <div><strong>Patient Name:</strong> {report.patientName}</div>
        <div><strong>Status:</strong> {report.status}</div>
        <div><strong>Chief Complaint:</strong> {report.chiefComplaint}</div>
        <div><strong>Duration:</strong> {report.duration}</div>
        <div><strong>Severity:</strong> {report.severity}</div>
      </div>

      <div style={{ marginBottom: '1rem' }}>
        <strong>Associated Symptoms:</strong>
        {report.associatedSymptoms?.length > 0 ? (
          <ul>
            {report.associatedSymptoms.map((symptom, idx) => (
              <li key={idx}>{symptom}</li>
            ))}
          </ul>
        ) : (
          <p style={{ margin: '0.25rem 0' }}>None reported</p>
        )}
      </div>

      <div style={{ marginBottom: '1rem' }}>
        <strong>Summary:</strong>
        <p style={{ margin: '0.25rem 0', color: '#475569' }}>{report.summary}</p>
      </div>

      {report.flaggedFollowUp && (
        <div style={{ background: '#fffbeb', padding: '0.75rem', borderRadius: '6px', display: 'flex', gap: '0.5rem' }}>
          <AlertTriangle size={18} color="#d97706" />
          <span style={{ color: '#92400e', fontSize: '0.875rem' }}>
            <strong>Follow-Up / Flag:</strong> {report.flaggedFollowUp}
          </span>
        </div>
      )}
    </div>
  );
}
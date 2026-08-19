import React, { useEffect, useState } from 'react';

const PROGRESS_STEPS = [
  { time: 0, text: "Connecting ClickHouse Cloud cluster" },
  { time: 3, text: "Compiling query intent & semantic context" },
  { time: 6, text: "Executing high-speed analytical SQL segments" },
  { time: 10, text: "Retrieving daily streaming counts & receipts" },
  { time: 14, text: "Initializing Vertex AI Gemini model agent" },
  { time: 19, text: "Reasoning over revenue legs & sentiment charts" },
  { time: 24, text: "Evaluating screen counts & extension criteria" },
  { time: 30, text: "Structuring final report and recommendation options" }
];

const LoadingSpinner = ({ message = "Analyzing studio data..." }) => {
  const [elapsed, setElapsed] = useState(0);
  const [dots, setDots] = useState('');

  useEffect(() => {
    const startTime = Date.now();
    const interval = setInterval(() => {
      setElapsed(((Date.now() - startTime) / 1000).toFixed(1));
    }, 100);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const dotsInterval = setInterval(() => {
      setDots(prev => {
        if (prev === '...') return '';
        if (prev === '..') return '...';
        if (prev === '.') return '..';
        return '.';
      });
    }, 500);

    return () => clearInterval(dotsInterval);
  }, []);

  const getDisplayMessage = () => {
    const elapsedSeconds = parseFloat(elapsed);
    if (elapsedSeconds < 2.5) {
      return message;
    }
    
    let activeStep = PROGRESS_STEPS[0].text;
    for (let i = 0; i < PROGRESS_STEPS.length; i++) {
      if (elapsedSeconds >= PROGRESS_STEPS[i].time) {
        activeStep = PROGRESS_STEPS[i].text;
      }
    }
    return activeStep;
  };

  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      justifyContent: 'center', 
      padding: '30px 16px', 
      gap: '14px',
      width: '100%'
    }}>
      {/* Self-contained spinning telemetry segment */}
      <div style={{ position: 'relative', width: '36px', height: '36px' }}>
        <div style={{
          position: 'absolute',
          inset: 0,
          borderRadius: '50%',
          border: '2px solid rgba(223, 183, 108, 0.06)'
        }} />
        <div style={{
          position: 'absolute',
          inset: 0,
          borderRadius: '50%',
          border: '2px solid transparent',
          borderTopColor: 'var(--primary)',
          animation: 'radarSweep 0.8s linear infinite'
        }} />
      </div>

      {/* Query/Actuator Status */}
      <p style={{ 
        color: 'var(--text-secondary)', 
        fontSize: '13px', 
        fontWeight: '500', 
        letterSpacing: '0.3px',
        textAlign: 'center',
        minHeight: '20px'
      }}>
        {getDisplayMessage()}{dots}
      </p>

      {/* Telemetry latency tracker */}
      <span style={{ 
        fontFamily: 'var(--font-mono)', 
        fontSize: '10px', 
        color: 'var(--primary)', 
        letterSpacing: '1.5px',
        textTransform: 'uppercase',
        opacity: 0.85
      }}>
        TELEMETRY LATENCY: {elapsed}S
      </span>
    </div>
  );
};

export default LoadingSpinner;

import React, { useEffect, useState, useMemo } from 'react';
import { warmUpBackend } from '../services/api';

const WarmUpOverlay = ({ onWarmedUp }) => {
  const [attempt, setAttempt] = useState(0);
  const [maxAttempts, setMaxAttempts] = useState(30);
  const [countdownVal, setCountdownVal] = useState(8);

  // Projector dust particles for the loading screen
  const dustParticles = useMemo(() =>
    Array.from({ length: 20 }, (_, i) => ({
      id: i,
      left: 30 + Math.random() * 40,       // cluster near center
      delay: Math.random() * 6,
      duration: 5 + Math.random() * 8,
      size: 1 + Math.random() * 2.5,
      opacity: 0.2 + Math.random() * 0.5,
      drift: -20 + Math.random() * 40,
    })),
  []);

  useEffect(() => {
    const triggerWarmUp = async () => {
      const isWarm = await warmUpBackend((current, max) => {
        setAttempt(current);
        setMaxAttempts(max);
      });
      if (isWarm && onWarmedUp) {
        onWarmedUp();
      }
    };

    triggerWarmUp();
  }, [onWarmedUp]);

  // Visual countdown effect for the vintage film reel leader
  useEffect(() => {
    const interval = setInterval(() => {
      setCountdownVal((prev) => (prev > 2 ? prev - 1 : 8));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="warmup-overlay">
      {/* Film grain texture overlay */}
      <div className="warmup-grain" />

      {/* Projector light cone from top */}
      <div className="projector-cone" />

      {/* Projector center beam */}
      <div className="projector-beam" />

      {/* Floating dust in the projector beam */}
      <div className="warmup-dust" aria-hidden="true">
        {dustParticles.map((p) => (
          <span
            key={p.id}
            className="warmup-dust-mote"
            style={{
              left: `${p.left}%`,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.duration}s`,
              width: `${p.size}px`,
              height: `${p.size}px`,
              opacity: p.opacity,
              '--drift': `${p.drift}px`,
            }}
          />
        ))}
      </div>

      {/* Vintage Film Leader Countdown Element */}
      <div className="countdown-wrapper">
        <div className="countdown-crosshair-v" />
        <div className="countdown-crosshair-h" />
        <div className="countdown-sweep" />
        {/* Tick marks around the circle */}
        <div className="countdown-ticks" />
        <span className="countdown-number">{countdownVal}</span>
      </div>

      {/* Clapperboard "ACTION" label */}
      <div className="warmup-clap-label">
        <span className="warmup-clap-stripe" />
        <span className="warmup-clap-stripe" />
        <span className="warmup-clap-stripe" />
        <span className="warmup-clap-text">◆ LIGHTS · CAMERA · ACTION ◆</span>
        <span className="warmup-clap-stripe" />
        <span className="warmup-clap-stripe" />
        <span className="warmup-clap-stripe" />
      </div>

      <div className="glass-card warmup-card">
        <h2 style={{ fontFamily: 'var(--font-display)', marginBottom: '12px', fontSize: '20px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--primary)' }}>
          Initializing Projector Beam
        </h2>
        
        <p style={{ color: 'var(--text-secondary)', fontSize: '13px', lineHeight: '1.6', marginBottom: '20px' }}>
          CineMetrics datasets are warming up on Google Cloud Run. This cold-start sequence triggers columnar aggregations and model cache restoration.
        </p>

        {/* Film reel icon animation */}
        <div className="warmup-reel-icon">
          <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="24" cy="24" r="22" stroke="currentColor" strokeWidth="1.5" opacity="0.4" />
            <circle cx="24" cy="24" r="15" stroke="currentColor" strokeWidth="1" opacity="0.3" />
            <circle cx="24" cy="24" r="5" fill="currentColor" opacity="0.2" />
            {[0, 60, 120, 180, 240, 300].map((angle) => {
              const rad = (angle * Math.PI) / 180;
              const cx = 24 + 18.5 * Math.cos(rad);
              const cy = 24 + 18.5 * Math.sin(rad);
              return <circle key={angle} cx={cx} cy={cy} r="3" fill="currentColor" stroke="currentColor" strokeWidth="0.5" opacity="0.25" />;
            })}
          </svg>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'center' }}>
          <div className="warmup-progress-bar">
            <div 
              className="warmup-progress-fill"
              style={{ width: `${(attempt / maxAttempts) * 100}%` }} 
            />
          </div>
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-muted)', letterSpacing: '0.5px' }}>
            REEL {attempt} OF {maxAttempts} — THREADING PROJECTOR
          </p>
        </div>
      </div>
    </div>
  );
};

export default WarmUpOverlay;

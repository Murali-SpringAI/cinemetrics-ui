import React, { useEffect, useRef, useState } from 'react';

/**
 * CinematicEffects — ambient cinema-themed visual layer.
 * Renders:
 *   1. Floating golden projector dust particles
 *   2. Mouse-following spotlight glow
 *   3. Film strip borders along the sidebar
 */
const CinematicEffects = () => {
  const spotlightRef = useRef(null);
  const [particles] = useState(() =>
    Array.from({ length: 35 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 12,
      duration: 8 + Math.random() * 14,
      size: 1.5 + Math.random() * 3,
      opacity: 0.15 + Math.random() * 0.35,
      drift: -30 + Math.random() * 60,
    }))
  );

  useEffect(() => {
    const spotlight = spotlightRef.current;
    if (!spotlight) return;

    const handleMove = (e) => {
      spotlight.style.setProperty('--spot-x', `${e.clientX}px`);
      spotlight.style.setProperty('--spot-y', `${e.clientY}px`);
      spotlight.style.opacity = '1';
    };

    const handleLeave = () => {
      spotlight.style.opacity = '0';
    };

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseleave', handleLeave);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseleave', handleLeave);
    };
  }, []);

  return (
    <>
      {/* 1. Spotlight cursor follow */}
      <div ref={spotlightRef} className="cinema-spotlight" />

      {/* 2. Projector dust particles */}
      <div className="cinema-particles" aria-hidden="true">
        {particles.map((p) => (
          <span
            key={p.id}
            className="cinema-particle"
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

      {/* 3. Film strip edge accents (left sidebar border) */}
      <div className="cinema-filmstrip cinema-filmstrip--left" aria-hidden="true">
        {Array.from({ length: 30 }, (_, i) => (
          <span key={i} className="filmstrip-hole" />
        ))}
      </div>
    </>
  );
};

export default CinematicEffects;

import React, { useEffect, useState } from 'react';
import { checkHealth } from '../services/api';
import { RefreshCw } from 'lucide-react';

const HealthIndicator = ({ onStatusChange }) => {
  const [status, setStatus] = useState('checking'); // 'up', 'down', 'checking'

  const verifyHealth = async () => {
    setStatus('checking');
    const isUp = await checkHealth();
    const newStatus = isUp ? 'up' : 'down';
    setStatus(newStatus);
    if (onStatusChange) {
      onStatusChange(newStatus);
    }
  };

  useEffect(() => {
    verifyHealth();

    // Poll every 45 seconds to keep warm & check status
    const interval = setInterval(() => {
      verifyHealth();
    }, 45000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="health-badge">
      <span className={`health-dot ${status === 'up' ? 'up' : status === 'down' ? 'down' : 'warming'}`} />
      <span>
        API Status: {status === 'up' ? 'Online' : status === 'down' ? 'Offline' : 'Checking...'}
      </span>
      <button 
        onClick={verifyHealth} 
        style={{ 
          background: 'none', 
          border: 'none', 
          cursor: 'pointer', 
          padding: 0, 
          display: 'flex', 
          alignItems: 'center', 
          marginLeft: '4px' 
        }}
        title="Check status"
      >
        <RefreshCw size={14} className={status === 'checking' ? 'pulse-slow' : ''} color="#94a3b8" />
      </button>
    </div>
  );
};

export default HealthIndicator;

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { getBriefing, queryAgent, getAnalyticsFilms } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import AgentResponse from '../components/AgentResponse';
import { FileText, Play, AlertCircle, CheckCircle, RefreshCw } from 'lucide-react';

const StudioBriefing = () => {
  const [loading, setLoading] = useState(false);
  const [briefingData, setBriefingData] = useState(null);
  const [error, setError] = useState(null);

  const fetchBriefing = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getBriefing();
      if (data) {
        setBriefingData({
          answer: data.summary || data.answer,
          recommendation: data.recommendation || 'HOLD',
          confidence: data.confidence || 0.8,
          risk_factors: data.risk_factors || [],
          queries_executed: data.queries_executed || [],
          processing_ms: data.processing_ms || 120
        });
      } else {
        setBriefingData(null);
      }
    } catch (err) {
      console.error(err);
      setError("Failed to fetch briefing.");
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateBriefing = async () => {
    setLoading(true);
    setError(null);
    try {
      // Fetch all films from the API to build a dynamic query
      let filmsContext = '';
      try {
        const films = await getAnalyticsFilms();
        if (films && films.length > 0) {
          const filmList = films.map(f => `${f.title} (${f.film_id})`).join(', ');
          filmsContext = ` The catalog films are: ${filmList}.`;
        }
      } catch (filmErr) {
        console.warn('Could not fetch films for briefing context, proceeding without:', filmErr);
      }

      const briefingQuery = `Provide a daily studio briefing summarizing performance, recommendations, and risk levels for all catalog films.${filmsContext}`;
      const data = await queryAgent(briefingQuery);
      if (data.error) {
        setError(data.error_message || "Agent failed to compile briefing.");
      } else {
        setBriefingData(data);
      }
    } catch (err) {
      console.error(err);
      setError("Failed to generate briefing via AI Agent. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBriefing();
  }, []);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ duration: 0.5 }}
      style={{ maxWidth: '900px', margin: '0 auto', width: '100%' }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <FileText size={20} color="var(--primary)" />
          <h1 style={{ fontFamily: 'var(--font-sans)', fontSize: '18px', fontWeight: '600', margin: 0, color: '#ffffff', letterSpacing: '-0.2px' }}>
            Executive Morning Briefing
          </h1>
        </div>
        {briefingData && (
          <button onClick={fetchBriefing} className="btn btn-secondary" style={{ padding: '8px 12px' }} disabled={loading}>
            <RefreshCw size={14} className={loading ? 'pulse-slow' : ''} />
          </button>
        )}
      </div>

      {loading ? (
        <div className="glass-card" style={{ padding: '80px 20px', display: 'flex', justifyContent: 'center' }}>
          <LoadingSpinner message="Retrieving morning intelligence briefing..." />
        </div>
      ) : error ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '40px', borderColor: 'var(--danger)' }}>
          <AlertCircle size={40} color="var(--danger)" style={{ marginBottom: '16px' }} />
          <h3 style={{ marginBottom: '8px', color: '#ffffff' }}>Execution Error</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '20px', fontSize: '13px' }}>{error}</p>
          <button onClick={fetchBriefing} className="btn btn-primary" style={{ fontSize: '13px' }}>Try Again</button>
        </div>
      ) : briefingData ? (
        <div className="letterbox-frame">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px', marginBottom: '20px' }}>
            <div>
              <span style={{ fontSize: '10px', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: '600', letterSpacing: '1px' }}>
                Generation Date
              </span>
              <h3 style={{ fontSize: '15px', fontWeight: '500', color: '#ffffff', marginTop: '2px' }}>
                {new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </h3>
            </div>
            <span className="badge badge-extend" style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
              <CheckCircle size={14} /> Compiled
            </span>
          </div>

          <AgentResponse response={briefingData} />
        </div>
      ) : (
        <div className="glass-card" style={{ textAlign: 'center', padding: '60px 30px' }}>
          <FileText size={40} color="var(--text-muted)" style={{ marginBottom: '20px' }} />
          <h2 style={{ fontFamily: 'var(--font-sans)', marginBottom: '12px', fontSize: '16.5px', fontWeight: '600', color: '#ffffff', letterSpacing: '-0.2px' }}>
            No Cached Studio Briefing Found
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13px', maxWidth: '500px', margin: '0 auto 24px auto', lineHeight: '1.6' }}>
            The pre-compiled cached briefing endpoint is currently empty. You can request the CineMetrics Agent to query ClickHouse in real-time and generate a fresh studio report now.
          </p>
          <button onClick={handleGenerateBriefing} className="btn btn-primary" style={{ fontSize: '13px' }}>
            <Play size={14} />
            Generate Live AI Briefing
          </button>
        </div>
      )}
    </motion.div>
  );
};

export default StudioBriefing;

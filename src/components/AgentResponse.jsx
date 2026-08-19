import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { 
  ShieldAlert, 
  CheckCircle, 
  AlertTriangle, 
  XCircle, 
  Timer, 
  Database, 
  ChevronDown, 
  ChevronUp,
  Copy,
  Check,
  Download
} from 'lucide-react';
import { preprocessAnswerText } from '../services/formatter';

const AgentResponse = ({ response, filmNames }) => {
  const [showQueries, setShowQueries] = useState(false);
  const [copied, setCopied] = useState(false);

  const {
    answer,
    recommendation,
    confidence,
    risk_factors = [],
    queries_executed = [],
    processing_ms
  } = response;

  const handleCopy = () => {
    if (!answer) return;
    navigator.clipboard.writeText(answer);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadPDF = (e) => {
    const cardElement = e.currentTarget.closest('.agent-response-card');
    if (!cardElement) return;

    cardElement.classList.add('print-container');
    window.print();
    cardElement.classList.remove('print-container');
  };

  const isComparisonResponse = (text) => {
    if (!text) return false;
    const lowerText = text.toLowerCase();
    
    const filmIdMatches = text.match(/film_\d+/gi) || [];
    const uniqueFilmIds = new Set(filmIdMatches.map(id => id.toLowerCase()));
    
    let matchedTitlesCount = 0;
    const catalogTitles = filmNames && filmNames.length > 0 ? filmNames : [
      "Galactic Frontier", "Midnight Pulse", "Neon Horizon", "Shadow Protocol", "Iron Colossus 4", 
      "Drift King", "Cyber Strike", "Retro Wave", "Primal Hunt", "Legends of the Deep", 
      "Fracture Point", "A Family Reborn", "Neon Dynasty", "The Quiet Storm", "Midnight Sonata", 
      "Speed Protocol", "The Last Accord"
    ];
    
    catalogTitles.forEach(title => {
      if (lowerText.includes(title.toLowerCase())) {
        matchedTitlesCount++;
      }
    });
    
    if (matchedTitlesCount > 1 || uniqueFilmIds.size > 1) {
      return true;
    }
    
    if (lowerText.includes("compare ") || lowerText.includes(" vs ") || lowerText.includes(" versus ")) {
      return true;
    }
    
    return false;
  };

  const getRecommendationBadge = () => {
    if (isComparisonResponse(answer)) return null;
    if (!recommendation) return null;
    const recLower = recommendation.toLowerCase();
    
    if (recLower === 'extend') {
      return (
        <span className="badge badge-extend">
          <CheckCircle size={13} style={{ strokeWidth: 2.5 }} /> EXTEND RUN
        </span>
      );
    } else if (recLower === 'pull') {
      return (
        <span className="badge badge-pull">
          <XCircle size={13} style={{ strokeWidth: 2.5 }} /> PULL FILM
        </span>
      );
    } else {
      return (
        <span className="badge badge-hold">
          <AlertTriangle size={13} style={{ strokeWidth: 2.5 }} /> HOLD RUN
        </span>
      );
    }
  };

  const renderMarkdownComponents = {
    code({ node, className, children, ...props }) {
      const match = /language-(\w+)/.exec(className || '');
      if (!match) {
        return (
          <span 
            style={{ 
              background: 'rgba(223, 183, 108, 0.12)', 
              color: 'var(--primary)', 
              padding: '2px 6px', 
              borderRadius: '4px', 
              fontFamily: 'var(--font-mono)',
              fontSize: '0.85em',
              fontWeight: '600',
              border: '1px solid rgba(223, 183, 108, 0.25)',
              display: 'inline-block',
              margin: '0 2px'
            }}
            {...props}
          >
            {children}
          </span>
        );
      }
      return (
        <code className={className} {...props}>
          {children}
        </code>
      );
    }
  };

  return (
    <div className="agent-response-card">
      {/* Print-only Letterhead */}
      <div className="print-only-header" style={{ display: 'none' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '2px solid #000000', paddingBottom: '8px', marginBottom: '24px' }}>
          <span style={{ fontWeight: '800', fontSize: '13px', letterSpacing: '1px', textTransform: 'uppercase', color: '#000000' }}>CineMetrics Executive Intelligence Briefing</span>
          <span style={{ fontSize: '11px', fontFamily: 'monospace', fontWeight: '500', color: '#000000' }}>DATE: {new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</span>
        </div>
      </div>

      {/* Response meta information toolbar */}
      <div className="response-header-meta">
        {getRecommendationBadge()}

        {confidence !== undefined && confidence !== null && (
          <div className="confidence-container" title="Vertex AI confidence score">
            <span style={{ fontSize: '10px', fontWeight: '700', letterSpacing: '0.5px', color: 'var(--text-muted)' }}>AI CONFIDENCE:</span>
            <div className="confidence-bar-bg">
              <div 
                className="confidence-bar-fill" 
                style={{ width: `${Math.min(100, Math.max(0, confidence * 100))}%` }} 
              />
            </div>
            <span style={{ fontWeight: '700', fontSize: '11px', color: 'var(--primary)' }}>{(confidence * 100).toFixed(0)}%</span>
          </div>
        )}

        {processing_ms && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: 'var(--text-secondary)', fontWeight: '500', fontFamily: 'var(--font-mono)' }}>
            <Timer size={13} style={{ color: 'var(--primary)' }} />
            <span>CLICKHOUSE: {processing_ms}ms</span>
          </div>
        )}

        <button 
          onClick={handleDownloadPDF}
          className="print-btn"
          style={{
            marginLeft: 'auto',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '11.5px',
            fontWeight: '600',
            letterSpacing: '0.5px',
            textTransform: 'uppercase',
            cursor: 'pointer',
            background: 'rgba(255, 255, 255, 0.02)',
            border: '1px solid rgba(223, 183, 108, 0.08)',
            padding: '6px 12px',
            borderRadius: '4px',
            color: 'var(--text-secondary)',
            transition: 'all 0.2s ease',
          }}
          title="Download PDF Briefing"
        >
          <Download size={12} color="var(--primary)" />
          <span>Download Briefing</span>
        </button>

        <button 
          onClick={handleCopy}
          className="copy-btn"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '11.5px',
            fontWeight: '600',
            letterSpacing: '0.5px',
            textTransform: 'uppercase',
            cursor: 'pointer',
            background: copied ? 'rgba(16, 185, 129, 0.08)' : 'rgba(255, 255, 255, 0.02)',
            border: copied ? '1px solid rgba(16, 185, 129, 0.2)' : '1px solid rgba(223, 183, 108, 0.08)',
            padding: '6px 12px',
            borderRadius: '4px',
            color: copied ? 'var(--success)' : 'var(--text-secondary)',
            transition: 'all 0.2s ease',
          }}
          title="Copy report to clipboard"
        >
          {copied ? (
            <>
              <Check size={12} style={{ color: 'var(--success)' }} />
              <span style={{ color: 'var(--success)' }}>Copied!</span>
            </>
          ) : (
            <>
              <Copy size={12} color="var(--primary)" />
              <span>Copy Report</span>
            </>
          )}
        </button>
      </div>

      {/* Main answer text formatted with Markdown */}
      <div className="markdown-content" style={{ fontSize: '14.5px', color: 'var(--text-primary)', lineHeight: '1.7', letterSpacing: '0.1px' }}>
        <ReactMarkdown components={renderMarkdownComponents}>
          {preprocessAnswerText(answer || "No response details generated.", filmNames)}
        </ReactMarkdown>
      </div>

      {/* Database Queries Executed (Trace) */}
      {queries_executed && queries_executed.length > 0 && (
        <div style={{ marginTop: '8px', borderTop: '1px solid rgba(223, 183, 108, 0.05)', paddingTop: '12px' }}>
          <button 
            onClick={() => setShowQueries(!showQueries)}
            className="sql-toggle-btn"
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '6px', 
              fontSize: '11px', 
              fontWeight: '600', 
              letterSpacing: '0.5px',
              textTransform: 'uppercase',
              cursor: 'pointer',
              background: 'rgba(255, 255, 255, 0.02)',
              border: '1px solid rgba(223, 183, 108, 0.08)',
              padding: '6px 12px',
              borderRadius: '4px',
              color: 'var(--text-secondary)'
            }}
          >
            <Database size={12} color="var(--primary)" />
            <span>ClickHouse Query Log ({queries_executed.length})</span>
            {showQueries ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
          </button>
          
          {showQueries && (
            <div className="sql-container" style={{ marginTop: '8px', animation: 'fadeIn 0.2s ease-out' }}>
              {queries_executed.map((sql, idx) => (
                <div key={idx} style={{ marginBottom: idx < queries_executed.length - 1 ? '12px' : 0 }}>
                  <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginBottom: '4px', fontFamily: 'var(--font-mono)' }}>-- QUERY #{idx + 1}</div>
                  <pre style={{ margin: 0, overflowX: 'auto', color: '#ffd580', fontSize: '12.5px', fontFamily: 'var(--font-mono)', whiteSpace: 'pre-wrap' }}>{sql}</pre>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Risk Factors section */}
      {risk_factors && risk_factors.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', borderTop: '1px solid rgba(223, 183, 108, 0.05)', paddingTop: '14px', marginTop: '4px' }}>
          <span style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
            <ShieldAlert size={13} color="var(--danger)" /> ASSOCIATED RISKS
          </span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {risk_factors.map((risk, index) => (
              <span 
                key={index} 
                style={{ 
                  fontSize: '11px', 
                  backgroundColor: 'rgba(239, 68, 68, 0.05)', 
                  border: '1px solid rgba(239, 68, 68, 0.15)', 
                  borderRadius: '30px', 
                  padding: '4px 12px', 
                  color: '#fca5a5',
                  fontWeight: '500'
                }}
              >
                {risk}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AgentResponse;

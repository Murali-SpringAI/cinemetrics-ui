import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { queryAgent, getAnalyticsFilms } from '../services/api';
import MessageBubble from '../components/MessageBubble';
import LoadingSpinner from '../components/LoadingSpinner';
import { Send, Sparkles, HelpCircle, FileText, BarChart2, RotateCcw } from 'lucide-react';

const SUGGESTED_QUERIES = [
  {
    title: "Weekly Performance",
    description: "Analyze box office performance trends across top films.",
    query: "What are the top performing films this week?"
  },
  {
    title: "Film Extension Analysis",
    description: "Evaluate whether to extend the run for Galactic Frontier in theatres.",
    query: "Film Galactic Frontier has been in theatres 3 weeks. Should we extend the run?"
  },
  {
    title: "Compare Film Legs",
    description: "Compare box office legs and revenue patterns for Galactic Frontier & The Last Accord.",
    query: "Compare Galactic Frontier and The Last Accord - which has better legs?"
  },
  {
    title: "Sentiment Tracking",
    description: "View the 14-day sentiment trend analysis for Iron Colossus 4.",
    query: "What is the sentiment score trend of Iron Colossus 4 over the last 14 days?"
  }
];

const QUICK_CHIPS = [
  { label: "Compare Film Legs", icon: BarChart2, query: "Compare Galactic Frontier and The Last Accord - which has better legs?" },
  { label: "Extension Criteria", icon: FileText, query: "Should we extend the run for Galactic Frontier?" },
  { label: "Sentiment Trends", icon: Sparkles, query: "What is the sentiment score trend of Iron Colossus 4 over the last 14 days?" }
];

const AgentQuery = () => {
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'agent',
      text: "Hello! I am your **CineMetrics AI Agent**. I have direct access to your ClickHouse data warehouse containing box office receipts, daily streaming views, sentiment tracks, and release contexts. \n\nAsk me questions like:\n* *'What are the top performing films this week?'*\n* *'Should we pull or extend Galactic Frontier?'*\n* *'Compare Galactic Frontier and The Last Accord on box office gross.'*"
    }
  ]);
  const [loading, setLoading] = useState(false);
  const [filmNames, setFilmNames] = useState([]);
  const chatEndRef = useRef(null);

  useEffect(() => {
    const fetchFilmNames = async () => {
      try {
        const films = await getAnalyticsFilms();
        if (films && films.length > 0) {
          setFilmNames(films.map(f => f.title));
        }
      } catch (err) {
        console.error("Failed to load film names dynamically for highlighting:", err);
      }
    };
    fetchFilmNames();
  }, []);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: 'welcome',
        sender: 'agent',
        text: "Hello! I am your **CineMetrics AI Agent**. I have direct access to your ClickHouse data warehouse containing box office receipts, daily streaming views, sentiment tracks, and release contexts. \n\nAsk me questions like:\n* *'What are the top performing films this week?'*\n* *'Should we pull or extend Galactic Frontier?'*\n* *'Compare Galactic Frontier and The Last Accord on box office gross.'*"
      }
    ]);
    setQuery('');
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSubmit = async (textToSend) => {
    const text = textToSend || query;
    if (!text.trim() || loading) return;

    // Add user message
    const userMsgId = Date.now().toString();
    setMessages(prev => [...prev, { id: userMsgId, sender: 'user', text }]);
    setQuery('');
    setLoading(true);

    try {
      const data = await queryAgent(text);
      
      // Check if API returned an agent error or successful parsing
      if (data.error) {
        setMessages(prev => [...prev, { 
          id: Date.now().toString(), 
          sender: 'agent', 
          text: `⚠️ **Agent Query Error**: ${data.error_message || "An unknown query processing failure occurred."}` 
        }]);
      } else {
        setMessages(prev => [...prev, { 
          id: Date.now().toString(), 
          sender: 'agent', 
          text: data.answer || "Query compiled successfully but returned no text answer.",
          agentResponse: data
        }]);
      }
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { 
        id: Date.now().toString(), 
        sender: 'agent', 
        text: "❌ **Connection Error**: Failed to communicate with the CineMetrics AI server. Please make sure the service is warm and try again." 
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSubmit();
    }
  };

  const handleChipClick = (qText) => {
    setQuery(qText);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ duration: 0.5 }}
      className="chat-container"
      style={{ width: '100%' }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Sparkles size={20} color="var(--primary)" className="pulse-slow" />
            <h1 style={{ fontFamily: 'var(--font-sans)', fontSize: '18px', fontWeight: '600', margin: 0, color: '#ffffff', letterSpacing: '-0.2px' }}>
              CineMetrics AI Agent
            </h1>
          </div>
          <p style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', margin: 0, textTransform: 'uppercase', letterSpacing: '1px', paddingLeft: '30px' }}>
            ClickHouse Cloud & Vertex AI Decision Engine
          </p>
        </div>

        {messages.length > 1 && (
          <button
            onClick={handleClearChat}
            className="btn btn-secondary"
            style={{
              padding: '6px 12px',
              fontSize: '12px',
              borderRadius: '6px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              height: 'fit-content'
            }}
          >
            <RotateCcw size={12} />
            <span>New Analysis</span>
          </button>
        )}
      </div>

      {/* Message History area */}
      <div className="chat-history" style={{ minHeight: '350px' }}>
        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} filmNames={filmNames} />
        ))}
        {loading && (
          <div className="chat-message agent">
            <div className="message-avatar">
              <Sparkles size={14} style={{ color: 'var(--primary)' }} />
            </div>
            <div className="message-bubble" style={{ minWidth: '250px' }}>
              <LoadingSpinner message="Consulting ClickHouse & Vertex AI Gemini..." />
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Suggested Queries Grid */}
      {messages.length === 1 && (
        <div style={{ marginTop: '20px' }}>
          <span style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '10px' }}>
            <HelpCircle size={13} color="var(--primary)" /> Suggested Queries
          </span>
          <div className="suggestions-grid">
            {SUGGESTED_QUERIES.map((q, idx) => (
              <button 
                key={idx} 
                className="suggestion-btn"
                onClick={() => handleSubmit(q.query)}
              >
                <span style={{ fontWeight: '600', color: 'var(--primary)', fontSize: '13.5px' }}>{q.title}</span>
                <span style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>{q.description}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Quick Prompt Chips */}
      <div className="quick-chips-container">
        {QUICK_CHIPS.map((chip, idx) => {
          const Icon = chip.icon;
          return (
            <button 
              key={idx} 
              className="quick-chip" 
              onClick={() => handleChipClick(chip.query)}
            >
              <Icon size={11} color="var(--primary)" />
              <span>{chip.label}</span>
            </button>
          );
        })}
      </div>

      {/* Input panel */}
      <div className="chat-input-area">
        <input 
          type="text" 
          className="chat-input"
          placeholder="Ask about film performance, revenue patterns, sentiment indices..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyPress}
          disabled={loading}
        />
        <button 
          className="btn btn-primary" 
          style={{ padding: '8px 16px', borderRadius: '6px' }}
          onClick={() => handleSubmit()}
          disabled={loading || !query.trim()}
          aria-label="Send query"
        >
          <Send size={13} />
        </button>
      </div>
    </motion.div>
  );
};

export default AgentQuery;

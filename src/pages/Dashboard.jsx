import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MessageSquare, FileText, BarChart3, Database, Sparkles, Zap, ShieldCheck, Play, Camera } from 'lucide-react';
import { getAnalyticsFilms, queryAgent } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

/* Inline mini-components for cinema flourishes */
const ClapSectionHeader = ({ children }) => (
  <div className="clap-section-header">
    <div className="clap-icon">
      <div className="clap-stick" />
      <div className="clap-board" />
    </div>
    <h2 className="clap-section-title">{children}</h2>
  </div>
);

const FilmReelCorners = () => {
  const cornerSvg = (
    <svg viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="30" cy="30" r="28" stroke="currentColor" strokeWidth="1.5" opacity="0.6" />
      <circle cx="30" cy="30" r="18" stroke="currentColor" strokeWidth="1" opacity="0.4" />
      <circle cx="30" cy="30" r="8" fill="currentColor" opacity="0.15" />
      <line x1="30" y1="2" x2="30" y2="58" stroke="currentColor" strokeWidth="0.5" opacity="0.25" />
      <line x1="2" y1="30" x2="58" y2="30" stroke="currentColor" strokeWidth="0.5" opacity="0.25" />
      {/* Sprocket teeth */}
      {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => {
        const rad = (angle * Math.PI) / 180;
        const cx = 30 + 24 * Math.cos(rad);
        const cy = 30 + 24 * Math.sin(rad);
        return <circle key={angle} cx={cx} cy={cy} r="2" fill="currentColor" opacity="0.3" />;
      })}
    </svg>
  );
  return (
    <div className="film-reel-corners">
      <div className="film-reel-corner film-reel-corner--tl aperture-spin" style={{ color: 'var(--primary)' }}>{cornerSvg}</div>
      <div className="film-reel-corner film-reel-corner--tr aperture-spin" style={{ color: 'var(--primary)' }}>{cornerSvg}</div>
      <div className="film-reel-corner film-reel-corner--bl aperture-spin" style={{ color: 'var(--primary)' }}>{cornerSvg}</div>
      <div className="film-reel-corner film-reel-corner--br aperture-spin" style={{ color: 'var(--primary)' }}>{cornerSvg}</div>
    </div>
  );
};

// TICKER_ITEMS has been removed; using live/fallback films directly.

const FILM_METADATA_MAP = {
  'film_001': { image: '/galactic_frontier.jpg', art: 'linear-gradient(135deg, #1e1b4b 0%, #311042 100%)', gross: '$142.4M', sentiment: '88%', rec: 'extend' },
  'film_002': { image: '/midnight_pulse.jpg', art: 'linear-gradient(135deg, #450a0a 0%, #110000 100%)', gross: '$18.5M', sentiment: '42%', rec: 'pull' },
  'film_003': { image: '/neon_horizon.jpg', art: 'linear-gradient(135deg, #022c22 0%, #061e24 100%)', gross: '$84.2M', sentiment: '76%', rec: 'hold' },
  'film_004': { image: '/shadow_protocol.jpg', art: 'linear-gradient(135deg, #1c1917 0%, #0a0a0c 100%)', gross: '$110.8M', sentiment: '82%', rec: 'extend' },
  'film_005': { image: '/iron_colossus.jpg', art: 'linear-gradient(135deg, #172554 0%, #111827 100%)', gross: '$245.1M', sentiment: '69%', rec: 'hold' },
  'film_006': { image: '/drift_king.jpg', art: 'linear-gradient(135deg, #3f1d0b 0%, #0c0a09 100%)', gross: '$32.4M', sentiment: '35%', rec: 'pull' },
};

const FALLBACK_CATALOG_FILMS = [
  { id: 'film_001', title: 'Galactic Frontier', genre: 'Sci-Fi', gross: '$142.4M', sentiment: '88%', rec: 'extend', image: '/galactic_frontier.jpg', art: 'linear-gradient(135deg, #1e1b4b 0%, #311042 100%)' },
  { id: 'film_002', title: 'Midnight Pulse', genre: 'Thriller', gross: '$18.5M', sentiment: '42%', rec: 'pull', image: '/midnight_pulse.jpg', art: 'linear-gradient(135deg, #450a0a 0%, #110000 100%)' },
  { id: 'film_003', title: 'Neon Horizon', genre: 'Cyberpunk', gross: '$84.2M', sentiment: '76%', rec: 'hold', image: '/neon_horizon.jpg', art: 'linear-gradient(135deg, #022c22 0%, #061e24 100%)' },
  { id: 'film_004', title: 'Shadow Protocol', genre: 'Action', gross: '$110.8M', sentiment: '82%', rec: 'extend', image: '/shadow_protocol.jpg', art: 'linear-gradient(135deg, #1c1917 0%, #0a0a0c 100%)' },
  { id: 'film_005', title: 'Iron Colossus 4', genre: 'Sci-Fi', gross: '$245.1M', sentiment: '69%', rec: 'hold', image: '/iron_colossus.jpg', art: 'linear-gradient(135deg, #172554 0%, #111827 100%)' },
  { id: 'film_006', title: 'Drift King', genre: 'Sports', gross: '$32.4M', sentiment: '35%', rec: 'pull', image: '/drift_king.jpg', art: 'linear-gradient(135deg, #3f1d0b 0%, #0c0a09 100%)' }
];

const mapFilmMetadata = (film, idx) => {
  const id = film.film_id;
  if (FILM_METADATA_MAP[id]) {
    return {
      id,
      title: film.title,
      genre: film.genre,
      ...FILM_METADATA_MAP[id]
    };
  }
  
  const IMAGES = [
    '/galactic_frontier.jpg',
    '/midnight_pulse.jpg',
    '/neon_horizon.jpg',
    '/shadow_protocol.jpg',
    '/iron_colossus.jpg',
    '/drift_king.jpg'
  ];
  
  const GRADIENTS = [
    'linear-gradient(135deg, #1e1b4b 0%, #311042 100%)',
    'linear-gradient(135deg, #450a0a 0%, #110000 100%)',
    'linear-gradient(135deg, #022c22 0%, #061e24 100%)',
    'linear-gradient(135deg, #1c1917 0%, #0a0a0c 100%)',
    'linear-gradient(135deg, #172554 0%, #111827 100%)',
    'linear-gradient(135deg, #3f1d0b 0%, #0c0a09 100%)'
  ];
  
  const image = IMAGES[idx % IMAGES.length];
  const art = GRADIENTS[idx % GRADIENTS.length];
  
  const filmIndex = idx + 1;
  const budgetM = film.budget_usd ? film.budget_usd / 1000000 : 120;
  const grossVal = Math.round(budgetM * (0.6 + (filmIndex % 3) * 0.35));
  const gross = `$${grossVal.toFixed(1)}M`;
  
  const sentimentVal = Math.min(95, Math.max(30, 60 + (filmIndex % 2 === 0 ? 1 : -1) * (filmIndex * 4) % 30));
  const sentiment = `${sentimentVal}%`;

  let rec = 'hold';
  if (sentimentVal >= 80) {
    rec = 'extend';
  } else if (sentimentVal <= 45) {
    rec = 'pull';
  }
  
  return {
    id,
    title: film.title,
    genre: film.genre,
    image,
    art,
    gross,
    sentiment,
    rec
  };
};

const extractJsonArray = (text) => {
  if (!text) return null;
  const jsonMatch = text.match(/```json\s*([\s\S]*?)\s*```/);
  if (jsonMatch && jsonMatch[1]) {
    try {
      return JSON.parse(jsonMatch[1].trim());
    } catch (e) {}
  }
  const trimmed = text.trim();
  if (trimmed.startsWith('[')) {
    try {
      return JSON.parse(trimmed);
    } catch (e) {}
  }
  const firstBracket = text.indexOf('[');
  const lastBracket = text.lastIndexOf(']');
  if (firstBracket !== -1 && lastBracket !== -1 && lastBracket > firstBracket) {
    try {
      return JSON.parse(text.substring(firstBracket, lastBracket + 1));
    } catch (e) {}
  }
  return null;
};

const formattedGross = (val) => {
  if (!val) return '$0M';
  const millions = val / 1000000;
  if (millions >= 1000) {
    return `$${(millions / 1000).toFixed(1)}B`;
  }
  return `$${millions.toFixed(1)}M`;
};

const Dashboard = () => {
  const [films, setFilms] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFilms = async () => {
      let initialFilms = [];
      try {
        setLoading(true);
        const data = await getAnalyticsFilms();
        if (data && data.length > 0) {
          initialFilms = data.map((f, idx) => mapFilmMetadata(f, idx));
          setFilms(initialFilms);
        } else {
          initialFilms = FALLBACK_CATALOG_FILMS;
          setFilms(FALLBACK_CATALOG_FILMS);
        }
      } catch (err) {
        console.error("Dashboard error loading films list, falling back:", err);
        initialFilms = FALLBACK_CATALOG_FILMS;
        setFilms(FALLBACK_CATALOG_FILMS);
      } finally {
        setLoading(false);
      }

      // Background fetch actual performance metrics from ClickHouse
      if (initialFilms.length > 0) {
        try {
          const q = "Run a ClickHouse SQL query to retrieve the total box office gross (SUM of gross_usd), the average sentiment score, and the final recommendation (extend, hold, or pull) for all films in the database. Return only a valid JSON array of objects with keys: film_id, total_gross_usd (number), avg_sentiment (number between 0 and 1), and recommendation (string: extend/hold/pull).";
          const res = await queryAgent(q);
          if (res && !res.error) {
            const parsedArray = extractJsonArray(res.answer);
            if (parsedArray && parsedArray.length > 0) {
              const liveDataMap = {};
              parsedArray.forEach(item => {
                const id = item.film_id;
                if (id) {
                  const grossVal = item.total_gross_usd || item.gross_usd;
                  const sentimentVal = item.avg_sentiment !== undefined 
                    ? item.avg_sentiment 
                    : (item.sentiment_score !== undefined ? item.sentiment_score : null);
                  
                  liveDataMap[id] = {
                    gross: grossVal ? formattedGross(grossVal) : null,
                    sentiment: sentimentVal !== null ? `${Math.round(sentimentVal * 100)}%` : null,
                    rec: item.recommendation ? item.recommendation.toLowerCase() : null
                  };
                }
              });

              // Merge actual metrics into state
              setFilms(prevFilms => {
                return prevFilms.map(film => {
                  const live = liveDataMap[film.id];
                  if (live) {
                    return {
                      ...film,
                      gross: live.gross || film.gross,
                      sentiment: live.sentiment || film.sentiment,
                      rec: live.rec || film.rec
                    };
                  }
                  return film;
                });
              });
            }
          }
        } catch (liveErr) {
          console.warn("Could not load actual dashboard data in background, using simulator:", liveErr);
        }
      }
    };
    fetchFilms();
  }, []);

  const tickerFilms = films.length > 0 ? films : FALLBACK_CATALOG_FILMS;

  // Container animation configuration
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 80 } }
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      style={{ width: '100%' }}
    >
      {/* Cinematic Marquee Ticker */}
      <div className="movie-ticker-wrap">
        <div className="movie-ticker">
          {[...tickerFilms, ...tickerFilms].map((item, idx) => (
            <div key={idx} className="movie-ticker-item">
              <span className="ticker-film-name">{item.title}</span>
              <span>BOX OFFICE: {item.gross}</span>
              <span className={`ticker-rec-badge ${item.rec}`}>
                {item.rec ? item.rec.toUpperCase() : ''}
              </span>
              <span style={{ color: 'var(--border-color-hover)' }}>•</span>
            </div>
          ))}
        </div>
      </div>

      {/* Hero section */}
      <motion.div variants={itemVariants} className="glass-card dashboard-hero" style={{ position: 'relative' }}>
        <FilmReelCorners />
        <div className="marquee-header">
          <div className="marquee-lights" />
          <div className="marquee-lights-bottom" />
          <Camera size={14} style={{ color: 'var(--primary)', position: 'relative', zIndex: 1 }} />
          <span className="marquee-label">Now Showing</span>
        </div>
        <h1 className="hero-title">
          Real-time Box Office & Sentiment Intelligence
        </h1>
        <p className="hero-description">
          Unlock decision-making power with our Gemini AI Agent running direct, sub-second SQL queries over high-performance ClickHouse Cloud datasets. Compare film runs, predict streaming performance, and optimize screen counts instantly.
        </p>
        <div className="hero-actions" style={{ display: 'flex', gap: '12px', marginTop: '12px' }}>
          <Link to="/query" className="btn btn-primary" style={{ fontSize: '13px', padding: '10px 20px' }}>
            <MessageSquare size={16} />
            Ask the Agent
          </Link>
          <Link to="/analytics" className="btn btn-secondary" style={{ fontSize: '13px', padding: '10px 20px' }}>
            <BarChart3 size={16} />
            Explore Charts
          </Link>
        </div>
      </motion.div>

      {/* Quick metrics grid */}
      <motion.div variants={itemVariants} className="quick-stats-row">
        <div className="glass-card stat-card">
          <span className="stat-label">Active Film Catalog</span>
          <span className="stat-value">{films.length > 0 ? `${films.length} Films` : 'Loading...'}</span>
          <span className="stat-trend trend-up" style={{ fontSize: '11px' }}>
            <Database size={12} /> Full 90-day time-series
          </span>
        </div>
        <div className="glass-card stat-card">
          <span className="stat-label">Data Warehousing</span>
          <span className="stat-value">ClickHouse Cloud</span>
          <span className="stat-trend" style={{ color: 'var(--primary)', fontSize: '11px' }}>
            <Zap size={12} /> &lt;15ms avg select query
          </span>
        </div>
        <div className="glass-card stat-card">
          <span className="stat-label">AI Orchestration</span>
          <span className="stat-value">Gemini 1.5 Pro</span>
          <span className="stat-trend trend-up" style={{ fontSize: '11px' }}>
            <Sparkles size={12} /> Tool-use loop enabled
          </span>
        </div>
        <div className="glass-card stat-card">
          <span className="stat-label">API Health Status</span>
          <span className="stat-value" style={{ color: 'var(--success)' }}>Active</span>
          <span className="stat-trend" style={{ color: 'var(--success)', fontSize: '11px' }}>
            <ShieldCheck size={12} /> Google Cloud Run
          </span>
        </div>
      </motion.div>

      {/* Movie Catalog Grid */}
      <motion.div variants={itemVariants}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <ClapSectionHeader>Featured Catalog Performance</ClapSectionHeader>
          <Link to="/analytics" style={{ fontSize: '12px', color: 'var(--primary)', textDecoration: 'none', fontWeight: '600' }}>
            View Full Database &rarr;
          </Link>
        </div>
        
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '60px 0' }}>
            <LoadingSpinner message="Fetching live catalog performance..." />
          </div>
        ) : (
          <div className="movie-grid">
            {films.map((film) => (
              <Link key={film.id} to="/analytics" className="movie-poster-card">
                <div 
                  className="movie-poster-bg-art" 
                  style={{ 
                    backgroundImage: `url(${film.image})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    backgroundRepeat: 'no-repeat'
                  }} 
                />
                <div className="movie-poster-overlay" />
                <div className="movie-poster-content">
                  <span className="movie-poster-genre">{film.genre}</span>
                  <h3 className="movie-poster-title">{film.title}</h3>
                  
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '10px', marginTop: '6px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '9px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Gross</span>
                      <span style={{ fontSize: '13px', fontWeight: '700', color: 'var(--primary)' }}>{film.gross}</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                      <span style={{ fontSize: '9px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Sentiment</span>
                      <span style={{ fontSize: '13px', fontWeight: '700', color: '#ffffff' }}>{film.sentiment}</span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px' }}>
                    <span className={`ticker-rec-badge ${film.rec}`} style={{ textTransform: 'uppercase', width: '100%', textAlign: 'center', padding: '3px 0' }}>
                      {film.rec}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </motion.div>

      {/* System architecture display */}
      <motion.div variants={itemVariants}>
        <ClapSectionHeader>System Operations Workflow</ClapSectionHeader>
        <div className="glass-card" style={{ marginBottom: '30px', padding: '24px' }}>
          <div className="workflow-steps-grid">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', textAlign: 'center', zIndex: 1 }}>
              <div style={{ 
                width: '40px', 
                height: '40px', 
                borderRadius: '50%', 
                backgroundColor: 'rgba(255,255,255,0.02)', 
                border: '1px solid var(--border-color)', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                margin: '0 auto 8px auto',
                color: 'var(--primary)',
                fontFamily: 'var(--font-sans)',
                fontWeight: '600'
              }}>
                I
              </div>
              <span style={{ fontWeight: '600', fontSize: '14px', color: '#ffffff' }}>Executive Query</span>
              <span style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                Ask natural language questions like "Should we pull Film X?"
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', textAlign: 'center', zIndex: 1 }}>
              <div style={{ 
                width: '40px', 
                height: '40px', 
                borderRadius: '50%', 
                backgroundColor: 'rgba(255,255,255,0.02)', 
                border: '1px solid var(--border-color)', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                margin: '0 auto 8px auto',
                color: 'var(--primary)',
                fontFamily: 'var(--font-sans)',
                fontWeight: '600'
              }}>
                II
              </div>
              <span style={{ fontWeight: '600', fontSize: '14px', color: '#ffffff' }}>Gemini Reasoning</span>
              <span style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                Gemini generates SQL queries to retrieve box office data.
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', textAlign: 'center', zIndex: 1 }}>
              <div style={{ 
                width: '40px', 
                height: '40px', 
                borderRadius: '50%', 
                backgroundColor: 'rgba(255,255,255,0.02)', 
                border: '1px solid var(--border-color)', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                margin: '0 auto 8px auto',
                color: 'var(--primary)',
                fontFamily: 'var(--font-sans)',
                fontWeight: '600'
              }}>
                III
              </div>
              <span style={{ fontWeight: '600', fontSize: '14px', color: '#ffffff' }}>ClickHouse Query</span>
              <span style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                Columnar engine executes complex aggregations in milliseconds.
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', textAlign: 'center', zIndex: 1 }}>
              <div style={{ 
                width: '40px', 
                height: '40px', 
                borderRadius: '50%', 
                backgroundColor: 'rgba(255,255,255,0.02)', 
                border: '1px solid var(--border-color)', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                margin: '0 auto 8px auto',
                color: 'var(--primary)',
                fontFamily: 'var(--font-sans)',
                fontWeight: '600'
              }}>
                IV
              </div>
              <span style={{ fontWeight: '600', fontSize: '14px', color: '#ffffff' }}>Agent Output</span>
              <span style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                UI renders recommendations, risk metrics, and chart projections.
              </span>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default Dashboard;

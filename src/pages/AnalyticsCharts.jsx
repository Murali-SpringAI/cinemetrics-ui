import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getAnalyticsFilms, getChartData } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import { BarChart, Bar, AreaChart, Area, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { BarChart3, TrendingUp, Users, Film } from 'lucide-react';

const FALLBACK_FILMS = [
  { id: 'film_001', title: 'Galactic Frontier', genre: 'Sci-Fi' },
  { id: 'film_002', title: 'Midnight Pulse', genre: 'Thriller' },
  { id: 'film_003', title: 'Neon Horizon', genre: 'Cyberpunk' },
  { id: 'film_004', title: 'Shadow Protocol', genre: 'Action' },
  { id: 'film_005', title: 'Iron Colossus 4', genre: 'Action' },
  { id: 'film_006', title: 'Drift King', genre: 'Sports' },
  { id: 'film_007', title: 'Cyber Strike', genre: 'Action' },
  { id: 'film_008', title: 'Retro Wave', genre: 'Comedy' },
  { id: 'film_009', title: 'Primal Hunt', genre: 'Adventure' },
  { id: 'film_010', title: 'Legends of the Deep', genre: 'Fantasy' }
];

// Normalize streaming platform slugs from API to display names
const normalizePlatform = (slug) => {
  const map = {
    netflix: 'Netflix',
    prime: 'Prime Video',
    disney_plus: 'Disney+',
    apple_tv: 'Apple TV+',
  };
  return map[slug] || slug;
};

// Map raw API payload from /api/analytics/chart-data/:filmId → chart-ready data
const mapApiToChartData = (apiData) => {
  const boxOffice = (apiData.box_office || []).map((item) => ({
    week: `Wk ${item.week_number}`,
    gross: Math.round(item.gross),
    theatres: Math.round(item.theatres),
  }));

  const sentiment = (apiData.sentiment || []).map((item) => ({
    day: item.day ? item.day.substring(5) : '??',   // Show MM-DD
    sentiment: Math.round((item.sentiment || 0) * 100),
    mentions: Math.round(item.mentions || 0),
  }));

  const streaming = (apiData.streaming || []).map((item) => ({
    platform: normalizePlatform(item.platform),
    views: Math.round(item.views),
    completion: Math.round((item.completion || 0) * 100),
  }));

  return { boxOffice, sentiment, streaming };
};

// High-fidelity seed generator for client-side fallback when API is unavailable
const generateMockData = (filmId) => {
  const filmIndex = parseInt(filmId.split('_')[1]) || 1;
  const multiplier = 1 + (filmIndex % 5) * 0.3;
  const trendSign = filmIndex % 2 === 0 ? 1 : -1;

  const boxOffice = Array.from({ length: 8 }, (_, i) => ({
    week: `Wk ${i + 1}`,
    gross: Math.round((4500000 - i * 400000 * multiplier) * (1 + Math.sin(i) * 0.08)),
    theatres: Math.round(3200 - i * 200 * multiplier),
  }));

  const sentiment = Array.from({ length: 10 }, (_, i) => ({
    day: `Day ${i * 3 + 1}`,
    sentiment: Math.round(Math.min(100, Math.max(20, 65 + trendSign * i * 3 + Math.cos(i) * 6))),
    mentions: Math.round((2500 + Math.sin(i) * 800) * multiplier),
  }));

  const streaming = [
    { platform: 'Netflix', views: Math.round(1800000 * multiplier), completion: 74 + (filmIndex % 3) * 5 },
    { platform: 'Prime Video', views: Math.round(1200000 * multiplier), completion: 68 + (filmIndex % 2) * 5 },
    { platform: 'Disney+', views: Math.round(1500000 * multiplier), completion: 82 + (filmIndex % 4) * 2 },
    { platform: 'Apple TV+', views: Math.round(600000 * multiplier), completion: 88 },
  ];

  return { boxOffice, sentiment, streaming };
};

const AnalyticsCharts = () => {
  const [films, setFilms] = useState([]);
  const [selectedFilm, setSelectedFilm] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingFilms, setLoadingFilms] = useState(true);
  const [isLive, setIsLive] = useState(false);
  const [liveData, setLiveData] = useState(null);

  useEffect(() => {
    const fetchFilms = async () => {
      try {
        setLoadingFilms(true);
        const data = await getAnalyticsFilms();
        if (data && data.length > 0) {
          const mapped = data.map(f => ({
            id: f.film_id,
            title: f.title,
            genre: f.genre,
            releaseDate: f.release_date,
            budgetUsd: f.budget_usd
          }));
          setFilms(mapped);
          setSelectedFilm(mapped[0].id);
        } else {
          setFilms(FALLBACK_FILMS);
          setSelectedFilm(FALLBACK_FILMS[0].id);
        }
      } catch (err) {
        console.error("Failed to load films list, falling back:", err);
        setFilms(FALLBACK_FILMS);
        setSelectedFilm(FALLBACK_FILMS[0].id);
      } finally {
        setLoadingFilms(false);
      }
    };
    fetchFilms();
  }, []);

  // Load chart data from the REST endpoint /api/analytics/chart-data/:filmId
  const loadChartData = async (filmId) => {
    if (!filmId) return;
    setLoading(true);
    setIsLive(false);
    setLiveData(null);

    try {
      const apiData = await getChartData(filmId);
      if (apiData) {
        const chartData = mapApiToChartData(apiData);
        setLiveData(chartData);
        setIsLive(true);
      }
    } catch (err) {
      console.warn('Chart data fetch failed, falling back to mock:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedFilm) {
      loadChartData(selectedFilm);
    }
  }, [selectedFilm]);

  const activeFilm = films.find(f => f.id === selectedFilm);
  const activeChartData = isLive && liveData ? liveData : generateMockData(selectedFilm);

  if (loadingFilms) {
    return (
      <div className="glass-card" style={{ padding: '80px 20px', display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '350px' }}>
        <LoadingSpinner message="Fetching analytics catalog from database..." />
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ duration: 0.5 }}
      style={{ width: '100%' }}
    >
      {/* Title Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '28px' }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-sans)', fontSize: '18px', fontWeight: '600', margin: 0, color: '#ffffff', letterSpacing: '-0.2px' }}>
            Real-Time Analytics Visualizer
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginTop: '4px' }}>
            Time-series telemetry from ClickHouse MergeTree tables
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ 
            fontSize: '11px', 
            fontWeight: '700', 
            padding: '6px 12px', 
            borderRadius: '4px',
            backgroundColor: isLive ? 'rgba(16, 185, 129, 0.1)' : 'rgba(223,183,108,0.06)',
            border: `1px solid ${isLive ? 'rgba(16, 185, 129, 0.2)' : 'rgba(223,183,108,0.15)'}`,
            color: isLive ? 'var(--success)' : 'var(--primary)',
            textTransform: 'uppercase',
            letterSpacing: '0.5px'
          }}>
            {isLive ? '⚡ ClickHouse Live Data' : '📊 Schema Visualizer Feed'}
          </span>
        </div>
      </div>

      {/* Selector and Metadata */}
      <div className="glass-card analytics-selector-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Film size={18} color="var(--primary)" />
          <span style={{ fontWeight: '600', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text-secondary)' }}>Selected Film:</span>
          <select 
            value={selectedFilm} 
            onChange={(e) => setSelectedFilm(e.target.value)}
            className="select-input"
            disabled={loading}
          >
            {films.map(film => (
              <option key={film.id} value={film.id}>
                {film.title} ({film.id})
              </option>
            ))}
          </select>
        </div>
        
        <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
          <div>
            <span style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Genre: </span>
            <span style={{ fontSize: '13px', fontWeight: '700', color: '#ffffff' }}>{activeFilm?.genre}</span>
          </div>
          <div>
            <span style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Source: </span>
            <span style={{ fontSize: '13px', fontWeight: '700', fontFamily: 'var(--font-mono)', color: 'var(--primary)' }}>
              {isLive ? 'clickhouse_live' : 'mock_schema'}
            </span>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="glass-card" style={{ padding: '80px 20px', display: 'flex', justifyContent: 'center' }}>
          <LoadingSpinner message={`Loading ClickHouse chart data for ${activeFilm?.title}...`} />
        </div>
      ) : (
        <>
          <div className="charts-grid">
            {/* Revenue Trajectory */}
            <div className="glass-card chart-wrapper">
              <div className="chart-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <TrendingUp size={16} color="var(--primary)" />
                  <span className="chart-title">Theatrical Box Office Revenue</span>
                </div>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>box_office_daily</span>
              </div>
              <div style={{ width: '100%', height: '260px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={activeChartData.boxOffice}>
                    <defs>
                      <linearGradient id="colorGross" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="var(--primary)" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                    <XAxis dataKey="week" stroke="var(--text-muted)" fontSize={9} tickLine={false} />
                    <YAxis 
                      stroke="var(--text-muted)" 
                      fontSize={9} 
                      tickLine={false}
                      tickFormatter={(tick) => tick >= 1000000 ? `$${(tick / 1000000).toFixed(1)}M` : `$${(tick / 1000).toFixed(0)}k`} 
                    />
                    <Tooltip 
                      wrapperStyle={{ outline: 'none', background: 'transparent', border: 'none' }}
                      contentStyle={{ backgroundColor: 'rgba(10, 10, 14, 0.97)', border: '1px solid rgba(223, 183, 108, 0.2)', borderRadius: '8px', color: '#ffffff', fontSize: '11px', padding: '10px 14px', boxShadow: '0 8px 24px rgba(0,0,0,0.7), 0 0 0 1px rgba(223,183,108,0.05)' }}
                      labelStyle={{ color: 'var(--primary)', fontWeight: '700', marginBottom: '4px', fontSize: '11px' }}
                      itemStyle={{ color: '#e2e8f0', fontFamily: 'var(--font-mono)' }}
                      formatter={(value) => [`$${value.toLocaleString()}`, 'Gross USD']}
                    />
                    <Area type="monotone" dataKey="gross" stroke="var(--primary)" fillOpacity={1} fill="url(#colorGross)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Sentiment Indexes */}
            <div className="glass-card chart-wrapper">
              <div className="chart-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Users size={16} color="var(--primary)" />
                  <span className="chart-title">Social Sentiment Index</span>
                </div>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>sentiment_hourly</span>
              </div>
              <div style={{ width: '100%', height: '260px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={activeChartData.sentiment}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                    <XAxis dataKey="day" stroke="var(--text-muted)" fontSize={9} tickLine={false} />
                    <YAxis stroke="var(--text-muted)" fontSize={9} tickLine={false} domain={[0, 100]} />
                    <Tooltip 
                      wrapperStyle={{ outline: 'none', background: 'transparent', border: 'none' }}
                      contentStyle={{ backgroundColor: 'rgba(10, 10, 14, 0.97)', border: '1px solid rgba(223, 183, 108, 0.2)', borderRadius: '8px', color: '#ffffff', fontSize: '11px', padding: '10px 14px', boxShadow: '0 8px 24px rgba(0,0,0,0.7), 0 0 0 1px rgba(223,183,108,0.05)' }}
                      labelStyle={{ color: 'var(--primary)', fontWeight: '700', marginBottom: '4px', fontSize: '11px' }}
                      itemStyle={{ color: '#e2e8f0', fontFamily: 'var(--font-mono)' }}
                      formatter={(value) => [`${value}%`, 'Sentiment Score']}
                    />
                    <Line type="monotone" dataKey="sentiment" stroke="var(--primary)" strokeWidth={2} dot={{ fill: '#0c0c0f', stroke: 'var(--primary)', strokeWidth: 2, r: 3 }} activeDot={{ r: 5 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Streaming Metrics */}
            <div className="glass-card chart-wrapper full-width-chart">
              <div className="chart-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <BarChart3 size={16} color="var(--primary)" />
                  <span className="chart-title">Streaming Platform Engagement & View Counts</span>
                </div>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>streaming_performance</span>
              </div>
              <div style={{ width: '100%', height: '260px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={activeChartData.streaming}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                    <XAxis dataKey="platform" stroke="var(--text-muted)" fontSize={10} tickLine={false} />
                    <YAxis 
                      yAxisId="left" 
                      stroke="var(--primary)" 
                      fontSize={9} 
                      tickLine={false}
                      tickFormatter={(tick) => tick >= 1000000 ? `${(tick / 1000000).toFixed(1)}M` : `${(tick / 1000).toFixed(0)}k`} 
                    />
                    <YAxis 
                      yAxisId="right" 
                      orientation="right" 
                      stroke="var(--danger)" 
                      fontSize={9} 
                      tickLine={false}
                      tickFormatter={(tick) => `${tick}%`}
                    />
                    <Tooltip 
                      wrapperStyle={{ outline: 'none', background: 'transparent', border: 'none' }}
                      contentStyle={{ backgroundColor: 'rgba(10, 10, 14, 0.97)', border: '1px solid rgba(223, 183, 108, 0.2)', borderRadius: '8px', color: '#ffffff', fontSize: '11px', padding: '10px 14px', boxShadow: '0 8px 24px rgba(0,0,0,0.7), 0 0 0 1px rgba(223,183,108,0.05)' }}
                      labelStyle={{ color: 'var(--primary)', fontWeight: '700', marginBottom: '4px', fontSize: '11px' }}
                      itemStyle={{ color: '#e2e8f0', fontFamily: 'var(--font-mono)' }}
                      formatter={(value, name) => [name === 'Views' ? value.toLocaleString() : `${value}%`, name]}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                    <Bar yAxisId="left" dataKey="views" name="Views" fill="var(--primary)" radius={[2, 2, 0, 0]} maxBarSize={40} />
                    <Bar yAxisId="right" dataKey="completion" name="Completion Rate (%)" fill="var(--danger)" radius={[2, 2, 0, 0]} maxBarSize={40} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </>
      )}
    </motion.div>
  );
};

export default AnalyticsCharts;

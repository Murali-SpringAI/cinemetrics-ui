import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import HealthIndicator from './components/HealthIndicator';
import WarmUpOverlay from './components/WarmUpOverlay';
import CinematicEffects from './components/CinematicEffects';
import Dashboard from './pages/Dashboard';
import AgentQuery from './pages/AgentQuery';
import StudioBriefing from './pages/StudioBriefing';
import AnalyticsCharts from './pages/AnalyticsCharts';
import { Menu } from 'lucide-react';

function App() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [healthStatus, setHealthStatus] = useState('checking');

  const handleHealthChange = (status) => {
    setHealthStatus(status);
  };

  return (
    <Router>
      <div className="app-container">
        {healthStatus === 'checking' && (
          <WarmUpOverlay onWarmedUp={() => setHealthStatus('up')} />
        )}
        {/* Glow ambient effects */}
        <div className="glow-effect" />
        <div className="glow-effect-bottom" />
        {/* Cinematic ambient overlays */}
        <CinematicEffects />

        {/* Sidebar Backdrop Overlay on Mobile */}
        {mobileSidebarOpen && (
          <div 
            className="sidebar-backdrop" 
            onClick={() => setMobileSidebarOpen(false)} 
          />
        )}

        {/* Navigation Sidebar */}
        <Sidebar 
          isCollapsed={sidebarCollapsed} 
          setIsCollapsed={setSidebarCollapsed} 
          mobileOpen={mobileSidebarOpen}
          setMobileOpen={setMobileSidebarOpen}
        />

        {/* Main Application Area */}
        <div className={`main-content ${sidebarCollapsed ? 'collapsed' : ''}`}>
          <header className="app-header">
            <button 
              className="mobile-menu-btn" 
              onClick={() => setMobileSidebarOpen(true)}
              aria-label="Open Menu"
            >
              <Menu size={20} />
            </button>
            <HealthIndicator onStatusChange={handleHealthChange} />
          </header>

          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/query" element={<AgentQuery />} />
            <Route path="/briefing" element={<StudioBriefing />} />
            <Route path="/analytics" element={<AnalyticsCharts />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;

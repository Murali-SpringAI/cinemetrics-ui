import React from 'react';
import { NavLink } from 'react-router-dom';
import { Film, MessageSquare, FileText, BarChart3, ChevronLeft, ChevronRight, X } from 'lucide-react';

const Sidebar = ({ isCollapsed, setIsCollapsed, mobileOpen, setMobileOpen }) => {
  const handleNavClick = () => {
    if (setMobileOpen) {
      setMobileOpen(false);
    }
  };

  return (
    <aside className={`sidebar ${isCollapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
      <div className="sidebar-logo">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Film className="pulse-slow" size={22} color="var(--primary)" />
          {!isCollapsed && <span className="logo-text">CineMetrics</span>}
        </div>
        {/* Mobile close button */}
        <button 
          className="mobile-close-btn"
          onClick={() => setMobileOpen(false)}
          aria-label="Close menu"
        >
          <X size={20} />
        </button>
      </div>

      <nav className="sidebar-nav">
        <NavLink 
          to="/" 
          className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          onClick={handleNavClick}
        >
          <Film size={20} />
          {!isCollapsed && <span>Dashboard</span>}
        </NavLink>

        <NavLink 
          to="/query" 
          className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          onClick={handleNavClick}
        >
          <MessageSquare size={20} />
          {!isCollapsed && <span>AI Agent Chat</span>}
        </NavLink>

        <NavLink 
          to="/briefing" 
          className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          onClick={handleNavClick}
        >
          <FileText size={20} />
          {!isCollapsed && <span>Studio Briefing</span>}
        </NavLink>

        <NavLink 
          to="/analytics" 
          className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          onClick={handleNavClick}
        >
          <BarChart3 size={20} />
          {!isCollapsed && <span>Analytics Charts</span>}
        </NavLink>
      </nav>

      <div className="sidebar-footer">
        <button 
          className="btn btn-secondary sidebar-toggle-btn" 
          style={{ padding: '8px', width: '100%', justifyContent: 'center' }}
          onClick={() => setIsCollapsed(!isCollapsed)}
          title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
        >
          {isCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;

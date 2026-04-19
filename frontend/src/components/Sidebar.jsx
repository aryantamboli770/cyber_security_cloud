import React, { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  BookOpen, 
  Shield, 
  FileText, 
  Key, 
  Cloud, 
  Activity, 
  Server, 
  Terminal, 
  Brain, 
  Wifi, 
  LogOut,
  RefreshCw
} from 'lucide-react';

const Sidebar = () => {
  const { user, logout } = useContext(AuthContext);

  if (!user) return null; // Don't show sidebar if not logged in

  const roleColor = user.role === 'admin' ? 'var(--accent-primary)' : 
                    user.role === 'librarian' ? 'var(--accent-secondary)' : 
                    'var(--accent-success)';

  const getInitials = (name) => {
    return name ? name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0,2) : 'U';
  };

  return (
    <div style={{
      width: '240px',
      backgroundColor: 'var(--bg-card)',
      borderRight: '1px solid var(--border-subtle)',
      position: 'fixed',
      top: 0,
      left: 0,
      height: '100vh',
      display: 'flex',
      flexDirection: 'column',
      zIndex: 1000
    }}>
      {/* Logo Section */}
      <div className="p-6 border-b" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
        <h2 className="text-gradient m-0" style={{ fontSize: '1.75rem', fontWeight: 800 }}>OLMS</h2>
        <div className="text-muted" style={{ fontSize: '0.8rem', letterSpacing: '0.05em' }}>SECURITY PLATFORM</div>
      </div>

      {/* Navigation */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem 1rem' }} className="sidebar-nav">
        <style>
          {`
            .nav-link-custom {
              display: flex;
              align-items: center;
              gap: 0.75rem;
              padding: 0.6rem 1rem;
              color: var(--text-muted);
              text-decoration: none;
              border-radius: 8px;
              margin-bottom: 0.25rem;
              transition: all 0.2s;
              font-size: 0.9rem;
              font-weight: 500;
            }
            .nav-link-custom:hover {
              background-color: rgba(255,255,255,0.05);
              color: var(--text-main);
            }
            .nav-link-custom.active {
              background-color: rgba(139, 92, 246, 0.15);
              color: var(--accent-primary);
              border-right: 3px solid var(--accent-primary);
            }
            .nav-section {
              font-size: 0.75rem;
              font-weight: 700;
              color: rgba(255,255,255,0.3);
              letter-spacing: 0.1em;
              margin: 1.5rem 0 0.5rem 1rem;
            }
          `}
        </style>

        <div className="nav-section">MAIN</div>
        <NavLink to="/dashboard" className="nav-link-custom"><LayoutDashboard size={18} /> Dashboard</NavLink>
        <NavLink to="/books" className="nav-link-custom"><BookOpen size={18} /> Books</NavLink>

        <div className="nav-section">ADMINISTRATION</div>
        {user.role === 'admin' && (
          <NavLink to="/admin" className="nav-link-custom"><Activity size={18} /> Admin Panel</NavLink>
        )}
        {user.role === 'admin' && (
          <NavLink to="/audit-logs" className="nav-link-custom"><FileText size={18} /> Audit Logs</NavLink>
        )}
        <NavLink to="/crypto-verify" className="nav-link-custom"><Key size={18} /> Crypto Verify</NavLink>

        <div className="nav-section">CLOUD</div>
        <NavLink to="/cloud-overview" className="nav-link-custom"><Cloud size={18} /> Cloud Overview</NavLink>
        <NavLink to="/security-status" className="nav-link-custom"><Activity size={18} /> Security Status</NavLink>
        <NavLink to="/system-health" className="nav-link-custom"><Server size={18} /> System Health</NavLink>

        <div className="nav-section" style={{ color: 'var(--accent-danger)' }}>ATTACK LAB</div>
        <NavLink to="/hacker-terminal" className="nav-link-custom" style={{ color: '#fca5a5' }}><Terminal size={18} /> Hacker Terminal</NavLink>
        {user.role === 'admin' && (
          <NavLink to="/ai-analyst" className="nav-link-custom" style={{ color: '#d8b4fe' }}><Brain size={18} /> AI Analyst</NavLink>
        )}
        <NavLink to="/attack-map" className="nav-link-custom" style={{ color: '#6ee7b7' }}><Wifi size={18} /> Attack Map</NavLink>
        <NavLink to="/security-toolset" className="nav-link-custom" style={{ color: '#fbbf24' }}><Shield size={18} /> Security Toolset</NavLink>
      </div>

      {/* Bottom User Section */}
      <div className="p-4" style={{ borderTop: '1px solid var(--border-subtle)', backgroundColor: 'rgba(0,0,0,0.2)' }}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div style={{
              width: '40px', height: '40px', borderRadius: '50%',
              backgroundColor: roleColor, color: '#fff',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 'bold', fontSize: '1rem',
              boxShadow: `0 0 10px ${roleColor}40`
            }}>
              {getInitials(user?.name)}
            </div>
            <div>
              <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-main)', lineHeight: 1.2 }}>
                {user?.name || 'User'}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'capitalize' }}>
                {user?.role || 'Guest'}
              </div>
            </div>
          </div>
          <button onClick={logout} style={{ 
            background: 'none', border: 'none', color: 'var(--text-muted)', 
            cursor: 'pointer', padding: '0.5rem' 
          }} title="Logout">
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;

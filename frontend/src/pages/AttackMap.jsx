import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import { Wifi, ShieldAlert, Activity, ShieldCheck, Server } from 'lucide-react';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);

const AttackMap = () => {
  const [events, setEvents] = useState([]);
  const [isConnected, setIsConnected] = useState(false);
  const [stats, setStats] = useState({ total: 0, attacks: 0, blocked: 0, passed: 0 });
  const [activePackets, setActivePackets] = useState([]);

  useEffect(() => {
    const socket = io('http://localhost:5000');
    
    socket.on('connect', () => setIsConnected(true));
    socket.on('disconnect', () => setIsConnected(false));
    
    socket.on('attack_event', (event) => {
      // Add event to feed
      setEvents(prev => [event, ...prev].slice(0, 50));
      
      // Update stats
      setStats(prev => {
        const newStats = { ...prev, total: prev.total + 1 };
        if (event.type === 'ATTACK_DETECTED') newStats.attacks += 1;
        if (event.blocked) newStats.blocked += 1;
        if (!event.blocked) newStats.passed += 1;
        return newStats;
      });

      // Spawn animated packet
      const packet = {
        id: event.id || Date.now(),
        type: event.type,
        blocked: event.blocked
      };
      setActivePackets(prev => [...prev, packet]);

      // Remove packet after animation (1.5s)
      setTimeout(() => {
        setActivePackets(prev => prev.filter(p => p.id !== packet.id));
      }, 1500);
    });

    return () => socket.disconnect();
  }, []);

  const clearEvents = () => {
    setEvents([]);
    setStats({ total: 0, attacks: 0, blocked: 0, passed: 0 });
  };

  const threatData = {
    labels: ['Normal', 'Blocked', 'Attacks'],
    datasets: [{
      data: [stats.passed, stats.blocked, stats.attacks],
      backgroundColor: ['#10b981', '#8b5cf6', '#ef4444'],
      borderWidth: 0
    }]
  };

  return (
    <div className="fade-in h-full flex flex-col">
      {/* Top Bar */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-3">
          <Wifi size={28} className="text-secondary" />
          <h2 className="text-gradient m-0" style={{ fontSize: '2rem' }}>Live Attack Map</h2>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded-full ${isConnected ? 'bg-success' : 'bg-danger'}`}></div>
            <span className="text-muted text-sm">{isConnected ? 'CONNECTED' : 'DISCONNECTED'}</span>
          </div>
          <span className="badge badge-purple">{stats.total} events today</span>
          <button className="btn" style={{ background: 'rgba(255,255,255,0.1)' }} onClick={clearEvents}>Clear</button>
        </div>
      </div>

      <div className="flex gap-6" style={{ height: 'calc(100vh - 150px)' }}>
        {/* Left: Live Feed */}
        <div className="glass-card flex flex-col p-4 w-1/4">
          <h4 className="text-white mb-4 border-b pb-2" style={{ borderColor: 'var(--border-subtle)' }}>Live Events</h4>
          <div className="flex-1 overflow-y-auto pr-2" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {events.length === 0 ? <div className="text-muted text-sm">No events detected.</div> : null}
            {events.map((ev, i) => (
              <div key={i} className="p-2 rounded flex items-center justify-between" style={{ 
                background: 'rgba(0,0,0,0.3)', 
                borderLeft: `3px solid ${ev.type === 'ATTACK_DETECTED' ? 'var(--accent-danger)' : ev.blocked ? 'var(--accent-primary)' : 'var(--accent-success)'}`,
                animation: 'slideIn 0.3s ease-out'
              }}>
                <div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-bold ${ev.type === 'ATTACK_DETECTED' ? 'text-danger' : ev.blocked ? 'text-primary' : 'text-success'}`}>
                      {ev.threat || 'Normal'}
                    </span>
                  </div>
                  <div className="text-muted font-mono" style={{ fontSize: '0.65rem' }}>{ev.endpoint}</div>
                </div>
                <div className="text-xs text-muted">{new Date(ev.timestamp).toLocaleTimeString()}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Center: Attack Visualization */}
        <div className="glass-card flex-1 flex items-center justify-center relative overflow-hidden" style={{ background: '#0a0b10' }}>
          {/* Static Infrastructure Nodes */}
          <div className="absolute flex justify-between items-center w-full px-12 z-10">
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 rounded-full border-2 flex items-center justify-center bg-dark" style={{ borderColor: 'var(--accent-danger)' }}>
                <Globe size={24} className="text-danger" />
              </div>
              <span className="text-xs text-muted mt-2">INTERNET</span>
            </div>
            
            <div className="flex flex-col items-center">
              <div className="w-20 h-20 rounded border-2 flex items-center justify-center bg-dark" style={{ borderColor: 'var(--accent-primary)' }}>
                <ShieldCheck size={32} className="text-primary" />
              </div>
              <span className="text-xs text-muted mt-2">AWS WAF</span>
            </div>

            <div className="flex flex-col items-center">
              <div className="w-20 h-20 rounded border-2 flex items-center justify-center bg-dark" style={{ borderColor: 'var(--accent-secondary)' }}>
                <Server size={32} className="text-secondary" />
              </div>
              <span className="text-xs text-muted mt-2">NODE.JS API</span>
            </div>

            <div className="flex flex-col items-center">
              <div className="w-16 h-20 rounded border-2 flex items-center justify-center bg-dark" style={{ borderColor: 'var(--accent-success)' }}>
                <Database size={24} className="text-success" />
              </div>
              <span className="text-xs text-muted mt-2">MONGODB</span>
            </div>
          </div>

          {/* Animated Packets */}
          <style>
            {`
              @keyframes movePacketFull { 0% { left: 10%; } 100% { left: 90%; } }
              @keyframes movePacketBlocked { 0% { left: 10%; } 100% { left: 35%; opacity: 0; transform: scale(3); } }
            `}
          </style>
          
          {activePackets.map(p => (
            <div key={p.id} style={{
              position: 'absolute',
              top: '50%',
              transform: 'translateY(-50%)',
              width: '12px', height: '12px',
              borderRadius: '50%',
              background: p.type === 'ATTACK_DETECTED' ? 'var(--accent-danger)' : p.blocked ? 'var(--accent-primary)' : 'var(--accent-success)',
              boxShadow: `0 0 10px ${p.type === 'ATTACK_DETECTED' ? 'var(--accent-danger)' : p.blocked ? 'var(--accent-primary)' : 'var(--accent-success)'}`,
              animation: `${p.blocked ? 'movePacketBlocked' : 'movePacketFull'} ${p.blocked ? '0.7s' : '1.5s'} linear forwards`,
              zIndex: 5
            }}></div>
          ))}

          {/* Background Connecting Lines */}
          <div className="absolute w-full h-1 bg-dark top-1/2 transform -translate-y-1/2 z-0"></div>
        </div>

        {/* Right: Stats */}
        <div className="glass-card w-1/4 p-4 flex flex-col">
          <h4 className="text-white mb-4 border-b pb-2" style={{ borderColor: 'var(--border-subtle)' }}>Attack Statistics</h4>
          
          <div className="flex justify-between items-center mb-2">
            <span className="text-muted text-sm">Total Requests</span>
            <span className="text-white font-mono">{stats.total}</span>
          </div>
          <div className="flex justify-between items-center mb-2">
            <span className="text-muted text-sm">Attacks Detected</span>
            <span className="text-danger font-mono font-bold">{stats.attacks}</span>
          </div>
          <div className="flex justify-between items-center mb-2">
            <span className="text-muted text-sm">Blocked by WAF</span>
            <span className="text-primary font-mono">{stats.blocked}</span>
          </div>
          <div className="flex justify-between items-center mb-6">
            <span className="text-muted text-sm">Passed Through</span>
            <span className="text-success font-mono">{stats.passed}</span>
          </div>

          <div className="mb-6">
            <div className="text-muted text-sm mb-1 text-center">Block Rate</div>
            <div className="text-center text-gradient" style={{ fontSize: '2.5rem', fontWeight: 800 }}>
              {stats.total > 0 ? Math.round((stats.blocked / stats.total) * 100) : 0}%
            </div>
          </div>

          <div className="flex-1 relative">
             <Doughnut data={threatData} options={{ maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { color: '#94a3b8' } } } }} />
          </div>
        </div>
      </div>
    </div>
  );
};

// Simple dummy components for icons not imported from lucide-react above
const Globe = ({size, className}) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>;
const Database = ({size, className}) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><ellipse cx="12" cy="5" rx="9" ry="3"></ellipse><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"></path><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path></svg>;

export default AttackMap;

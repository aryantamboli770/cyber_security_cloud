import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import Sidebar from './components/Sidebar';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Books from './pages/Books';
import AdminPanel from './pages/AdminPanel';
import AuditLogs from './pages/AuditLogs';
import SecurityDemo from './pages/SecurityDemo';
import CloudOverview from './pages/CloudOverview';
import SecurityStatus from './pages/SecurityStatus';
import SystemHealth from './pages/SystemHealth';

// New Pages
import HackerTerminal from './pages/HackerTerminal';
import AIAnalyst from './pages/AIAnalyst';
import AttackMap from './pages/AttackMap';
import CryptoVerify from './pages/CryptoVerify';
import SecurityToolset from './pages/SecurityToolset';

const PrivateRoute = ({ children }) => {
  const { user, loading } = React.useContext(AuthContext);
  if (loading) return null;
  return user ? children : <Navigate to="/login" replace />;
};

// Component to hide sidebar on login page
const AppLayout = () => {
  const { user } = React.useContext(AuthContext);
  const location = useLocation();
  const isLoginPage = location.pathname === '/login';
  const showSidebar = user && !isLoginPage;

  return (
    <div className="app-layout">
      {showSidebar && <Sidebar />}
      <main className={!showSidebar ? "w-full" : "main-content"}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/"               element={<PrivateRoute><Dashboard /></PrivateRoute>} />
          <Route path="/dashboard"      element={<Navigate to="/" replace />} />
          <Route path="/books"          element={<PrivateRoute><Books /></PrivateRoute>} />
          <Route path="/admin"          element={<PrivateRoute><AdminPanel /></PrivateRoute>} />
          <Route path="/audit-logs"     element={<PrivateRoute><AuditLogs /></PrivateRoute>} />
          <Route path="/security-demo"  element={<SecurityDemo />} />
          <Route path="/cloud-overview" element={<PrivateRoute><CloudOverview /></PrivateRoute>} />
          <Route path="/security-status" element={<PrivateRoute><SecurityStatus /></PrivateRoute>} />
          <Route path="/system-health"  element={<PrivateRoute><SystemHealth /></PrivateRoute>} />
          
          {/* New Attack Lab Routes */}
          <Route path="/hacker-terminal" element={<PrivateRoute><HackerTerminal /></PrivateRoute>} />
          <Route path="/ai-analyst"     element={<PrivateRoute><AIAnalyst /></PrivateRoute>} />
          <Route path="/attack-map"     element={<PrivateRoute><AttackMap /></PrivateRoute>} />
          <Route path="/crypto-verify"  element={<PrivateRoute><CryptoVerify /></PrivateRoute>} />
          <Route path="/security-toolset" element={<PrivateRoute><SecurityToolset /></PrivateRoute>} />
          
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppLayout />
      </Router>
    </AuthProvider>
  );
}

export default App;

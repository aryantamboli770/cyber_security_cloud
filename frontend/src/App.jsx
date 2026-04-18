import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Books from './pages/Books';
import AdminPanel from './pages/AdminPanel';
import AuditLogs from './pages/AuditLogs';
import SecurityDemo from './pages/SecurityDemo';

const PrivateRoute = ({ children }) => {
  const user = localStorage.getItem('user');
  return user ? children : <Navigate to="/login" replace />;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App min-vh-100 d-flex flex-column">
          <Navbar />
          <main className="flex-grow-1 pb-5">
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/"               element={<PrivateRoute><Dashboard /></PrivateRoute>} />
              <Route path="/books"          element={<PrivateRoute><Books /></PrivateRoute>} />
              <Route path="/admin"          element={<PrivateRoute><AdminPanel /></PrivateRoute>} />
              <Route path="/audit-logs"     element={<PrivateRoute><AuditLogs /></PrivateRoute>} />
              <Route path="/security-demo"  element={<SecurityDemo />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;

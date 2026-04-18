import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login, isSecureMode } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div className="container mt-5">
      <div className="row justify-content-center">
        <div className="col-md-5 mt-5">
          <div className="card glass-card p-4 cyber-border">
            <h2 className="text-center text-gradient mb-4">SYSTEM LOGIN</h2>
            
            <div className={`alert ${isSecureMode ? 'alert-success' : 'alert-danger'} text-center fw-bold py-2`}>
              Mode: {isSecureMode ? 'SECURE (bcrypt+JWT)' : 'VULNERABLE (Plain text/Bypass)'}
            </div>

            {error && <div className="alert alert-warning py-2">{error}</div>}
            
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label text-muted fw-bold">Email address</label>
                <input 
                  type="email" 
                  className="form-control bg-dark text-white border-secondary" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@olms.com"
                  required 
                />
              </div>
              <div className="mb-4">
                <label className="form-label text-muted fw-bold">Password</label>
                <input 
                  type="password" 
                  className="form-control bg-dark text-white border-secondary" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={isSecureMode ? "Stu@789" : "Password@123 (Vuln bypass)"}
                  required 
                />
              </div>
              <button type="submit" className="btn btn-primary-custom w-100 fw-bold fs-5 py-2">
                AUTHENTICATE
              </button>
            </form>
            
            <div className="mt-4 text-muted small">
              <p className="mb-1"><strong>Demo Accounts:</strong></p>
              <ul className="list-unstyled">
                <li>Admin: admin@olms.com / Admin@123</li>
                <li>Librarian: librarian@olms.com / Lib@456</li>
                <li>Student: student@olms.com / Stu@789</li>
                <li>Victim (Spoof Demo): victim@olms.com / Password@123</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;

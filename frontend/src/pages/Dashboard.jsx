import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

const Dashboard = () => {
  const { user } = useContext(AuthContext);

  return (
    <div className="container mt-4">
      <h2 className="mb-4 text-gradient">Dashboard Overview</h2>
      
      <div className="row g-4">
        <div className="col-md-4">
          <div className="card glass-card h-100 p-4 border-primary">
            <h5 className="text-primary fw-bold">Total Books</h5>
            <h2 className="display-4 text-white">20</h2>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card glass-card h-100 p-4 border-warning">
            <h5 className="text-warning fw-bold">Active Borrowings</h5>
            <h2 className="display-4 text-white">5</h2>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card glass-card h-100 p-4 border-danger">
            <h5 className="text-danger fw-bold">Security Alerts</h5>
            <h2 className="display-4 text-white">12</h2>
          </div>
        </div>
      </div>

      <div className="mt-5 glass-card p-4">
        <h4>Welcome back, <span className="text-info">{user?.name}</span></h4>
        <p className="text-muted">Your current access level is: <strong className="text-warning">{user?.role}</strong></p>
        <hr className="border-secondary" />
        <p>Use the navigation menu to access system modules or navigate to the <strong className="text-white">STRIDE Demo</strong> to view security testing.</p>
      </div>
    </div>
  );
};

export default Dashboard;

import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

const SecurityToggle = () => {
  const { isSecureMode, toggleSecurityMode } = useContext(AuthContext);

  return (
    <div className="d-flex align-items-center ms-3 glass-card px-3 py-1">
      <span className="me-2 fw-bold text-white small">MODE:</span>
      <div className="form-check form-switch m-0 d-flex align-items-center">
        <input 
          className={`form-check-input fs-5 mt-0 ${isSecureMode ? 'bg-success border-success' : 'bg-danger border-danger'}`} 
          type="checkbox" 
          role="switch" 
          id="securityToggle" 
          checked={isSecureMode}
          onChange={toggleSecurityMode}
          style={{ cursor: 'pointer' }}
        />
        <label className={`form-check-label ms-2 fw-bold ${isSecureMode ? 'text-success' : 'text-danger'}`} htmlFor="securityToggle">
          {isSecureMode ? 'SECURE (🟢)' : 'VULNERABLE (🔴)'}
        </label>
      </div>
    </div>
  );
};

export default SecurityToggle;

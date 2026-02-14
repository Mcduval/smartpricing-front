import React from 'react';

const LoadingSpinner = ({ message = 'Chargement...' }) => {
  return (
    <div className="spinner-container">
      <div className="flex-col flex-center">
        <div className="spinner" role="status" aria-live="polite"></div>
        {message && <p className="mt-2 text-secondary">{message}</p>}
      </div>
    </div>
  );
};

export default LoadingSpinner;
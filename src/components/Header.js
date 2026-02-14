import React from 'react';
import { useNavigate } from 'react-router-dom';

const Header = ({ title, showBack = false, backPath = '/' }) => {
  const navigate = useNavigate();

  const handleBack = () => {
    if (backPath) {
      navigate(backPath);
    } else {
      navigate(-1);
    }
  };

  return (
    <header className="header">
      <div className="header-content">
        {showBack && (
          <button
            className="back-button"
            onClick={handleBack}
            aria-label="Retour"
          >
            ←
          </button>
        )}
        <h1 className="header-title">{title}</h1>
      </div>
    </header>
  );
};

export default Header;
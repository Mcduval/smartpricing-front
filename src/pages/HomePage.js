/* eslint-disable no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */
import React from 'react';
import { useNavigate } from 'react-router-dom';
import Footer from '../components/Footer';

const HomePage = () => {
  const navigate = useNavigate();

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{
        backgroundColor: 'var(--primary)',
        color: 'white',
        padding: '2rem 1rem',
        textAlign: 'center'
      }}>
        <h1 style={{ fontSize: '2rem', fontWeight: '700', marginBottom: '0.5rem' }}>
          SmartPricing Transport
        </h1>
        <p style={{ opacity: 0.9, fontSize: '1.125rem' }}>
          Transport intelligent à Douala
        </p>
      </div>

      {/* Main Content */}
      <div className="container" style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '2rem 1rem'
      }}>
        <div style={{ maxWidth: '500px', margin: '0 auto', width: '100%' }}>
          <h2 style={{
            textAlign: 'center',
            marginBottom: '2rem',
            color: 'var(--text-primary)',
            fontSize: '1.5rem'
          }}>
            Choisissez votre rôle
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <button
              className="btn btn-secondary btn-lg"
              onClick={() => navigate('/auth', { state: { role: 'passenger' } })}
              style={{ fontSize: '1.25rem' }}
            >
              <span style={{ marginRight: '0.5rem' }}>🚖</span>
              Je suis passager
            </button>

            <button
              className="btn btn-primary btn-lg"
              onClick={() => navigate('/auth', { state: { role: 'driver' } })}
              style={{ fontSize: '1.25rem' }}
            >
              <span style={{ marginRight: '0.5rem' }}>👨‍✈️</span>
              Je suis conducteur
            </button>
          </div>

          <div style={{
            marginTop: '3rem',
            textAlign: 'center',
            color: 'var(--text-secondary)',
            fontSize: '0.875rem'
          }}>
            <p>✓ Prix transparents</p>
            <p>✓ Paiement Mobile Money</p>
            <p>✓ Notation mutuelle</p>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default HomePage;
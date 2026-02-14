/* eslint-disable no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { getUserRides } from '../services/api';
import Header from '../components/Header';
import LoadingSpinner from '../components/LoadingSpinner';

const PassengerRidesPage = () => {
  const navigate = useNavigate();
  const { user, setCurrentRide } = useApp();
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }
    fetchRides();
  }, [user, navigate]);

  const fetchRides = async () => {
    setLoading(true);
    try {
      const result = await getUserRides(user.id);
      setRides(result.rides || []);
    } catch (err) {
      setError(err.message || 'Erreur lors du chargement de l\'historique');
    } finally {
      setLoading(false);
    }
  };

  const handleRideClick = (ride) => {
    // Si la course est active, on peut la reprendre pour le suivi
    if (['pending', 'accepted', 'started'].includes(ride.status)) {
      setCurrentRide(ride);
      navigate('/passenger/tracking');
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      pending: { bg: '#fff3e0', color: '#e65100', label: 'En attente' },
      accepted: { bg: '#e3f2fd', color: '#1565c0', label: 'Acceptée' },
      started: { bg: '#f3e5f5', color: '#7b1fa2', label: 'En cours' },
      completed: { bg: '#e8f5e9', color: '#2e7d32', label: 'Terminée' },
      cancelled: { bg: '#ffebee', color: '#c62828', label: 'Annulée' }
    };
    
    const style = styles[status] || { bg: '#f5f5f5', color: '#757575', label: status };
    
    return (
      <span style={{
        backgroundColor: style.bg,
        color: style.color,
        padding: '4px 8px',
        borderRadius: '12px',
        fontSize: '0.75rem',
        fontWeight: '600'
      }}>
        {style.label}
      </span>
    );
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--background)' }}>
      <Header title="Mes courses" showBack backPath="/passenger" />
      
      <div className="container" style={{ padding: '1.5rem 1rem' }}>
        {loading && <LoadingSpinner message="Chargement de l'historique..." />}
        
        {error && (
          <div className="error-message">
            {error}
            <button className="btn btn-sm btn-primary mt-2" onClick={fetchRides}>Réessayer</button>
          </div>
        )}

        {!loading && !error && rides.length === 0 && (
          <div className="card text-center" style={{ padding: '3rem 1rem' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📭</div>
            <h3>Aucune course</h3>
            <p style={{ color: 'var(--text-secondary)' }}>Vous n'avez pas encore effectué de course.</p>
            <button 
              className="btn btn-primary mt-2"
              onClick={() => navigate('/passenger')}
            >
              Commander une course
            </button>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {rides.map((ride) => (
            <div 
              key={ride.id} 
              className="card"
              onClick={() => handleRideClick(ride)}
              style={{ 
                cursor: ['pending', 'accepted', 'started'].includes(ride.status) ? 'pointer' : 'default',
                borderLeft: ['pending', 'accepted', 'started'].includes(ride.status) ? '4px solid var(--primary)' : 'none'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '0.5rem' }}>
                <div style={{ fontWeight: '600', fontSize: '1rem' }}>
                  {new Date(ride.created_at).toLocaleDateString()} à {new Date(ride.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                </div>
                {getStatusBadge(ride.status)}
              </div>

              <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
                <div>📍 {ride.start_location?.address || 'Départ'}</div>
                <div style={{ marginTop: '4px' }}>🏁 {ride.end_location?.address || 'Arrivée'}</div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #eee', paddingTop: '0.5rem' }}>
                <div style={{ fontWeight: '700', color: 'var(--primary)' }}>
                  {ride.price?.toLocaleString()} FCFA
                </div>
                {ride.driver && (
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    Chauffeur: {ride.driver.name}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PassengerRidesPage;

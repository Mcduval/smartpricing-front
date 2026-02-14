/* eslint-disable no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { getRideById, cancelRide } from '../services/api';
import Header from '../components/Header';

const PassengerTrackingPage = () => {
  const navigate = useNavigate();
  const { currentRide, selectedDriver, setCurrentRide, setSelectedDriver } = useApp();
  const [rideStatus, setRideStatus] = useState(currentRide?.status || 'pending');
  const [estimatedTime, setEstimatedTime] = useState(8);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  useEffect(() => {
    if (!currentRide) {
      navigate('/passenger');
      return;
    }

    // Polling pour vérifier le statut de la course toutes les 5 secondes
    const interval = setInterval(async () => {
      try {
        const response = await getRideById(currentRide.id);
        if (response.success && response.ride) {
          const updatedRide = response.ride;
          setRideStatus(updatedRide.status);
          
          // Si la course est terminée, rediriger vers la notation
          if (updatedRide.status === 'completed') {
            navigate('/passenger/rating');
          }
          
          // Mettre à jour le conducteur si assigné (cas où on vient de pending)
          if (updatedRide.driver && !selectedDriver) {
            setSelectedDriver(updatedRide.driver);
          }
        }
      } catch (err) {
        console.error("Erreur de suivi:", err);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [currentRide, navigate, selectedDriver, setSelectedDriver]);

  const handleCancel = async () => {
    try {
      if (currentRide?.id) {
        await cancelRide(currentRide.id);
      }
      setCurrentRide(null);
      navigate('/passenger');
    } catch (err) {
      console.error('Error canceling ride:', err);
    }
  };

  const handleComplete = () => {
    navigate('/passenger/rating');
  };

  const getStatusInfo = () => {
    switch (rideStatus) {
      case 'pending':
        return {
          title: 'Recherche de conducteur',
          message: 'Veuillez patienter...',
          color: 'var(--warning)',
          icon: '🔍'
        };
      case 'accepted':
        return {
          title: 'Course acceptée',
          message: 'Votre conducteur est en route',
          color: 'var(--primary)',
          icon: '🚗'
        };
      case 'started':
        return {
          title: 'Course en cours',
          message: 'Bon voyage !',
          color: 'var(--success)',
          icon: '✅'
        };
      default:
        return {
          title: 'En attente',
          message: '',
          color: 'var(--text-secondary)',
          icon: '⏱️'
        };
    }
  };

  const statusInfo = getStatusInfo();

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--background)' }}>
      <Header title="Suivi de course" showBack={true} backPath={null} />
      
      <div className="container" style={{ padding: '1.5rem 1rem' }}>
        {/* Map Placeholder */}
        <div className="map-placeholder" style={{ marginBottom: '1.5rem' }}>
          <div>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🗺️</div>
            <div style={{ fontSize: '1.25rem', fontWeight: '600' }}>
              Carte en temps réel
            </div>
            <div style={{ fontSize: '0.875rem', opacity: 0.8, marginTop: '0.5rem' }}>
              Position du conducteur mise à jour
            </div>
          </div>
        </div>

        {/* Status Card */}
        <div className="card" style={{ 
          borderLeft: `4px solid ${statusInfo.color}`,
          marginBottom: '1rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.75rem' }}>
            <div style={{ fontSize: '2rem' }}>{statusInfo.icon}</div>
            <div>
              <div style={{ fontSize: '1.125rem', fontWeight: '600', color: statusInfo.color }}>
                {statusInfo.title}
              </div>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                {statusInfo.message}
              </div>
            </div>
          </div>
        </div>

        {/* Driver Info */}
        <div className="card">
          <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
            Votre conducteur
          </div>
          
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <div className="driver-avatar" style={{ width: '60px', height: '60px', fontSize: '1.25rem' }}>
              {selectedDriver?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'DR'}
            </div>
            
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '0.25rem' }}>
                {selectedDriver?.name || 'Conducteur'}
              </div>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                {(selectedDriver?.vehicle_type || selectedDriver?.vehicleType) === 'taxi' ? '🚖 Taxi' : '🏍️ Moto'} • 
                ⭐ {(selectedDriver?.rating || 5).toFixed(1)}
              </div>
            </div>
          </div>
        </div>

        {/* Time Estimate */}
        <div className="card" style={{ textAlign: 'center', backgroundColor: 'rgba(26, 35, 126, 0.05)' }}>
          <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
            {rideStatus === 'started' ? 'Temps restant estimé' : 'Arrivée estimée'}
          </div>
          <div style={{ fontSize: '2.5rem', fontWeight: '700', color: 'var(--primary)' }}>
            {estimatedTime} min
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1.5rem' }}>
          <button className="btn btn-outline">
            📞 Contacter le conducteur
          </button>

          {rideStatus !== 'started' && (
            <button
              className="btn btn-error"
              onClick={() => setShowCancelConfirm(true)}
            >
              ❌ Annuler la course
            </button>
          )}

          {rideStatus === 'started' && (
            <button
              className="btn btn-success"
              onClick={handleComplete}
            >
              ✅ Terminer la course
            </button>
          )}
        </div>

        {/* Trip Progress */}
        <div className="card" style={{ marginTop: '1.5rem' }}>
          <div style={{ fontSize: '0.875rem', fontWeight: '600', marginBottom: '1rem' }}>
            Progression du trajet
          </div>
          
          <div style={{ position: 'relative', paddingLeft: '2rem' }}>
            <div style={{ 
              position: 'absolute',
              left: '11px',
              top: '8px',
              bottom: '8px',
              width: '2px',
              backgroundColor: rideStatus === 'started' ? 'var(--success)' : 'var(--border)'
            }}></div>

            <div style={{ marginBottom: '1.5rem', position: 'relative' }}>
              <div style={{ 
                position: 'absolute',
                left: '-1.75rem',
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                backgroundColor: 'var(--success)',
                border: '3px solid white',
                boxShadow: 'var(--shadow-md)'
              }}></div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Départ</div>
              <div style={{ fontSize: '0.875rem', fontWeight: '500' }}>
                {currentRide?.pickupAddress || 'Point de départ'}
              </div>
            </div>

            <div style={{ position: 'relative' }}>
              <div style={{ 
                position: 'absolute',
                left: '-1.75rem',
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                backgroundColor: rideStatus === 'started' ? 'var(--success)' : 'white',
                border: `3px solid ${rideStatus === 'started' ? 'var(--success)' : 'var(--border)'}`,
                boxShadow: 'var(--shadow-md)'
              }}></div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Destination</div>
              <div style={{ fontSize: '0.875rem', fontWeight: '500' }}>
                {currentRide?.destinationAddress || 'Point d\'arrivée'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Cancel Confirmation Modal */}
      {showCancelConfirm && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '1rem'
        }}>
          <div className="card" style={{ maxWidth: '400px', width: '100%' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1rem' }}>
              Annuler la course ?
            </h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
              Êtes-vous sûr de vouloir annuler cette course ? Le conducteur sera notifié.
            </p>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button
                className="btn btn-outline"
                onClick={() => setShowCancelConfirm(false)}
                style={{ flex: 1 }}
              >
                Non, continuer
              </button>
              <button
                className="btn btn-error"
                onClick={handleCancel}
                style={{ flex: 1 }}
              >
                Oui, annuler
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PassengerTrackingPage;
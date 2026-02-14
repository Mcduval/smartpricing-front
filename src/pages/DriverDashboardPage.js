/* eslint-disable no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { getPendingRides, acceptRide, rejectRide } from '../services/api';
import Header from '../components/Header';
import LoadingSpinner from '../components/LoadingSpinner';

const DriverDashboardPage = () => {
  const navigate = useNavigate();
  const { user, setCurrentRide } = useApp();
  const [isOnline, setIsOnline] = useState(true);
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dailyEarnings, setDailyEarnings] = useState(12500);
  const [todayRides, setTodayRides] = useState(8);

  useEffect(() => {
    // Vérifier si l'utilisateur est connecté
    if (!user) {
      navigate('/auth');
      return;
    }
    fetchPendingRides();
  }, [user, navigate]);

  const fetchPendingRides = async () => {
    setLoading(true);
    try {
      const result = await getPendingRides(user?.id);
      setRides(result || []);
    } catch (err) {
      console.error('Error fetching rides:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (ride) => {
    try {
      await acceptRide(ride.id);
      setCurrentRide(ride);
      navigate('/driver/navigation');
    } catch (err) {
      console.error('Error accepting ride:', err);
    }
  };

  const handleReject = async (rideId) => {
    try {
      await rejectRide(rideId);
      setRides(prev => prev.filter(r => r.id !== rideId));
    } catch (err) {
      console.error('Error rejecting ride:', err);
    }
  };

  const toggleOnlineStatus = () => {
    setIsOnline(prev => !prev);
  };

  // Gestion robuste des données (supporte snake_case de la BDD et camelCase du frontend)
  const driverVehicleType = user?.vehicle_type || user?.vehicleType;

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--background)' }}>
      <Header title="Tableau de bord" showBack backPath="/" />
      
      <div className="container" style={{ padding: '1.5rem 1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem' }}>
          <button 
            className="btn btn-outline btn-sm" 
            onClick={() => navigate('/driver/rides')}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          >
            📜 Historique
          </button>
        </div>

        {/* Driver Status */}
        <div className="card">
          <div className="flex-between" style={{ marginBottom: '1rem' }}>
            <div>
              <div style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '0.25rem' }}>
                {user?.name || 'Chauffeur'}
              </div>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                {driverVehicleType === 'moto' ? '🏍️ Moto' : '🚖 Taxi'} • ⭐ {user?.rating ? Number(user.rating).toFixed(1) : '5.0'}
              </div>
            </div>
            <div className="toggle">
              <input
                type="checkbox"
                checked={isOnline}
                onChange={toggleOnlineStatus}
              />
              <span className="toggle-slider"></span>
            </div>
          </div>
          
          <div className={`status-indicator ${isOnline ? 'status-online' : 'status-offline'}`}>
            <span className="status-dot"></span>
            {isOnline ? 'En ligne - Disponible' : 'Hors ligne'}
          </div>
        </div>

        {/* Daily Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
          <div className="card text-center">
            <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
              Gains du jour
            </div>
            <div style={{ fontSize: '1.75rem', fontWeight: '700', color: 'var(--success)' }}>
              {dailyEarnings.toLocaleString()}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
              FCFA
            </div>
          </div>
          
          <div className="card text-center">
            <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
              Courses effectuées
            </div>
            <div style={{ fontSize: '1.75rem', fontWeight: '700', color: 'var(--primary)' }}>
              {todayRides}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
              courses
            </div>
          </div>
        </div>

        {/* Section Title */}
        <h2 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem' }}>
          Demandes à proximité
        </h2>

        {/* Loading State */}
        {loading && <LoadingSpinner message="Recherche des demandes..." />}

        {/* Offline State */}
        {!isOnline && !loading && (
          <div className="card text-center">
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>😴</div>
            <div style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '0.5rem' }}>
              Mode hors ligne
            </div>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
              Activez votre statut en ligne pour recevoir des demandes de course
            </p>
            <button
              className="btn btn-success"
              onClick={toggleOnlineStatus}
            >
              Passer en ligne
            </button>
          </div>
        )}

        {/* No Rides Available */}
        {isOnline && !loading && rides.length === 0 && (
          <div className="card text-center">
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔍</div>
            <div style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '0.5rem' }}>
              Aucune demande pour le moment
            </div>
            <p style={{ color: 'var(--text-secondary)' }}>
              Restez en ligne, de nouvelles demandes arrivent bientôt
            </p>
          </div>
        )}

        {/* Ride Requests */}
        {isOnline && !loading && rides.map((ride) => (
          <div key={ride.id} className="card" style={{ marginBottom: '1rem' }}>
            <div style={{ marginBottom: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '0.75rem' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                    Passager
                  </div>
                  <div style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '0.25rem' }}>
                    {ride.passenger?.name || 'Client'}
                  </div>
                  <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                    ⭐ {(ride.passenger?.rating || 5).toFixed(1)}
                  </div>
                </div>
                <div className="badge badge-success" style={{ fontSize: '1.125rem', fontWeight: '700' }}>
                  {ride.estimatedPrice?.toLocaleString() || 0} FCFA
                </div>
              </div>

              <div style={{ 
                borderTop: '1px solid var(--border)', 
                paddingTop: '0.75rem',
                marginTop: '0.75rem'
              }}>
                <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '0.5rem' }}>
                  <div style={{ 
                    width: '20px', 
                    height: '20px', 
                    borderRadius: '50%', 
                    backgroundColor: 'var(--success)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontSize: '0.75rem',
                    flexShrink: 0
                  }}>
                    A
                  </div>
                  <div style={{ fontSize: '0.875rem', flex: 1 }}>
                    {ride.pickupAddress || 'Point de prise en charge'}
                  </div>
                </div>

                <div style={{ marginLeft: '10px', borderLeft: '2px dashed var(--border)', height: '16px' }}></div>

                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <div style={{ 
                    width: '20px', 
                    height: '20px', 
                    borderRadius: '50%', 
                    backgroundColor: 'var(--error)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontSize: '0.75rem',
                    flexShrink: 0
                  }}>
                    B
                  </div>
                  <div style={{ fontSize: '0.875rem', flex: 1 }}>
                    {ride.destinationAddress || 'Destination'}
                  </div>
                </div>
              </div>

              <div style={{ 
                display: 'flex', 
                gap: '1rem', 
                marginTop: '0.75rem',
                fontSize: '0.875rem',
                color: 'var(--text-secondary)'
              }}>
                <span>📍 {ride.distance?.toFixed(1) || 0} km</span>
                <span>⏱️ ~{Math.round((ride.distance || 0) * 5)} min</span>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <button
                className="btn btn-outline btn-sm"
                onClick={() => handleReject(ride.id)}
                style={{ borderColor: 'var(--error)', color: 'var(--error)' }}
              >
                Refuser
              </button>
              <button
                className="btn btn-success btn-sm"
                onClick={() => handleAccept(ride)}
              >
                Accepter
              </button>
            </div>
          </div>
        ))}

        {/* Quick Actions */}
        {isOnline && (
          <div style={{ marginTop: '2rem' }}>
            <button
              className="btn btn-outline"
              onClick={fetchPendingRides}
            >
              🔄 Actualiser les demandes
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default DriverDashboardPage;
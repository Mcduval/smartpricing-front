/* eslint-disable no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { getNearbyDrivers } from '../services/api';
import Header from '../components/Header';
import LoadingSpinner from '../components/LoadingSpinner';

const PassengerDriversPage = () => {
  const navigate = useNavigate();
  const { rideDetails, setSelectedDriver, updateRideDetails } = useApp();
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sortBy, setSortBy] = useState('distance');
  const [filterType, setFilterType] = useState(rideDetails.vehicleType || 'all');

  useEffect(() => {
    fetchDrivers();
  }, [filterType]); // Recharger quand le filtre change

  const fetchDrivers = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Using Douala coordinates as default
      const lat = 4.0511;
      const lng = 9.7679;
      const result = await getNearbyDrivers(lat, lng, filterType);
      setDrivers(result.drivers || result || []);
    } catch (err) {
      setError(err.message || 'Erreur lors de la récupération des conducteurs');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectDriver = (driver) => {
    // Mettre à jour le type de véhicule si différent de la recherche initiale
    const driverType = driver.vehicleType || driver.vehicle_type;
    if (driverType && driverType !== rideDetails.vehicleType) {
      updateRideDetails({
        ...rideDetails,
        vehicleType: driverType
      });
    }
    setSelectedDriver(driver);
    navigate('/passenger/confirm');
  };

  const sortDrivers = (driversToSort) => {
    const sorted = [...driversToSort];
    
    switch (sortBy) {
      case 'distance':
        return sorted.sort((a, b) => (a.distance || 0) - (b.distance || 0));
      case 'rating':
        return sorted.sort((a, b) => (b.rating || 0) - (a.rating || 0));
      default:
        return sorted;
    }
  };

  const getInitials = (name) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <span key={i} style={{ color: i <= rating ? '#ffc107' : '#ddd' }}>
          ★
        </span>
      );
    }
    return stars;
  };

  const sortedDrivers = sortDrivers(drivers);

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--background)' }}>
      <Header title="Conducteurs disponibles" showBack backPath="/passenger" />
      
      <div className="container" style={{ padding: '1.5rem 1rem' }}>
        {/* Trip Summary */}
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
            Votre trajet
          </div>
          <div style={{ fontWeight: '600', marginBottom: '0.25rem' }}>
            {rideDetails.pickupAddress || 'Départ'} → {rideDetails.destinationAddress || 'Arrivée'}
          </div>
          <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
            {rideDetails.distance} km • Prix estimé: {rideDetails.estimatedPrice?.toLocaleString()} FCFA
          </div>
        </div>

        {/* Vehicle Type Filter (Nouveau) */}
        <div style={{ marginBottom: '1rem' }}>
          <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto', paddingBottom: '0.5rem' }}>
            <button
              className={`btn btn-sm ${filterType === 'all' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setFilterType('all')}
            >
              Tous
            </button>
            <button
              className={`btn btn-sm ${filterType === 'taxi' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setFilterType('taxi')}
            >
              🚖 Taxis
            </button>
            <button
              className={`btn btn-sm ${filterType === 'moto' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setFilterType('moto')}
            >
              🏍️ Motos
            </button>
          </div>
        </div>

        {/* Sort Filters */}
        <div style={{ marginBottom: '1.5rem' }}>
          <div style={{ fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.75rem', color: 'var(--text-secondary)' }}>
            Trier par:
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button
              className={`quick-tag ${sortBy === 'distance' ? 'active' : ''}`}
              onClick={() => setSortBy('distance')}
            >
              Distance
            </button>
            <button
              className={`quick-tag ${sortBy === 'rating' ? 'active' : ''}`}
              onClick={() => setSortBy('rating')}
            >
              Note
            </button>
          </div>
        </div>

        {/* Loading State */}
        {loading && <LoadingSpinner message="Recherche des conducteurs..." />}

        {/* Error State */}
        {error && (
          <div className="error-message">
            {error}
            <button
              className="btn btn-primary btn-sm"
              onClick={fetchDrivers}
              style={{ marginTop: '1rem' }}
            >
              Réessayer
            </button>
          </div>
        )}

        {/* Drivers List */}
        {!loading && !error && sortedDrivers.length === 0 && (
          <div className="card text-center">
            <p style={{ color: 'var(--text-secondary)' }}>
              Aucun conducteur disponible pour le moment.
            </p>
            <button
              className="btn btn-primary"
              onClick={fetchDrivers}
              style={{ marginTop: '1rem' }}
            >
              Actualiser
            </button>
          </div>
        )}

        {!loading && !error && sortedDrivers.map((driver) => (
          <div key={driver.id} className="driver-card">
            <div className="driver-avatar">
              {getInitials(driver.name || 'Driver')}
            </div>
            
            <div className="driver-info">
              <div className="driver-name">{driver.name || 'Conducteur'}</div>
              
              <div className="driver-meta">
                <div className="driver-rating">
                  {renderStars(Math.round(driver.rating || 5))}
                  <span style={{ marginLeft: '0.25rem' }}>
                    {(driver.rating || 5).toFixed(1)}
                  </span>
                </div>
                
                <span className="badge badge-primary">
                  {(driver.vehicleType || driver.vehicle_type) === 'taxi' ? '🚖 Taxi' : '🏍️ Moto'}
                </span>
              </div>
              
              <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                📍 {(driver.distance || 1.2).toFixed(1)} km • 
                ⏱️ Arrivée dans {Math.round((driver.distance || 1.2) * 5)} min
              </div>
            </div>
            
            <button
              className="btn btn-primary btn-sm"
              onClick={() => handleSelectDriver(driver)}
              style={{ minWidth: '100px' }}
            >
              Sélectionner
            </button>
          </div>
        ))}

        {/* Info Message */}
        {!loading && !error && sortedDrivers.length > 0 && (
          <div style={{ textAlign: 'center', marginTop: '2rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
            {sortedDrivers.length} conducteur{sortedDrivers.length > 1 ? 's' : ''} disponible{sortedDrivers.length > 1 ? 's' : ''}
          </div>
        )}
      </div>
    </div>
  );
};

export default PassengerDriversPage;
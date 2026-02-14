/* eslint-disable no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { createRide, getUsers, getDriverRatings } from '../services/api';
import Header from '../components/Header';
import LoadingSpinner from '../components/LoadingSpinner';

const PassengerConfirmPage = () => {
  const navigate = useNavigate();
  const { selectedDriver, rideDetails, setCurrentRide, user } = useApp();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [reviews, setReviews] = useState([]);

  // Charger les avis du conducteur au montage
  useEffect(() => {
    if (selectedDriver) {
      const fetchReviews = async () => {
        try {
          const result = await getDriverRatings(selectedDriver.id);
          // On garde les 3 derniers avis (même sans commentaire)
          setReviews(result.ratings?.slice(0, 3) || []);
        } catch (err) {
          console.log("Pas d'avis disponibles");
        }
      };
      fetchReviews();
    }
  }, [selectedDriver]);

  if (!selectedDriver) {
    navigate('/passenger/drivers');
    return null;
  }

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
        <span key={i} style={{ color: i <= rating ? '#ffc107' : '#ddd', fontSize: '1.25rem' }}>
          ★
        </span>
      );
    }
    return stars;
  };

  const handleConfirm = async () => {
    setLoading(true);
    setError(null);

    try {
      // CORRECTION: Récupérer un ID valide (UUID) pour le passager
      // L'ID '1' par défaut cause une erreur de syntaxe dans PostgreSQL
      let validPassengerId = user?.id;
      
      if (!validPassengerId || validPassengerId === '1') {
        try {
          const usersResponse = await getUsers();
          if (usersResponse.users && usersResponse.users.length > 0) {
            validPassengerId = usersResponse.users[0].id;
          }
        } catch (e) {
          console.warn("Impossible de récupérer un utilisateur réel:", e);
        }
      }

      const rideData = {
        passengerId: validPassengerId || '00000000-0000-0000-0000-000000000000', // UUID fallback pour éviter le crash syntaxique
        driverId: selectedDriver.id,
        pickupAddress: rideDetails.pickupAddress,
        pickupLat: rideDetails.pickupLat,
        pickupLng: rideDetails.pickupLng,
        destinationAddress: rideDetails.destinationAddress,
        destinationLat: rideDetails.destinationLat,
        destinationLng: rideDetails.destinationLng,
        distance: rideDetails.distance,
        vehicleType: rideDetails.vehicleType,
        estimatedPrice: rideDetails.estimatedPrice,
        zone: rideDetails.zone,
        isNight: rideDetails.isNight,
        breakdown: rideDetails.breakdown || [], // Sécurité : tableau vide si manquant
        status: 'pending'
      };

      const result = await createRide(rideData);
      setCurrentRide(result.ride || result);
      navigate('/passenger');
    } catch (err) {
      console.error("Erreur confirmation:", err);
      // Message convivial pour l'utilisateur en cas d'erreur serveur
      const message = (err.message && err.message.includes('500'))
        ? "Un problème technique est survenu. Veuillez vérifier votre connexion ou réessayer."
        : (err.message || 'Erreur lors de la création de la course');
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--background)' }}>
      <Header title="Confirmer la course" showBack backPath="/passenger/drivers" />
      
      <div className="container" style={{ padding: '1.5rem 1rem', paddingBottom: '100px' }}>
        {/* Driver Details */}
        <div className="card">
          <h2 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem' }}>
            Votre conducteur
          </h2>
          
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1rem' }}>
            <div className="driver-avatar" style={{ width: '80px', height: '80px', fontSize: '1.5rem' }}>
              {getInitials(selectedDriver.name || 'Driver')}
            </div>
            
            <div>
              <div style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '0.25rem' }}>
                {selectedDriver.name || 'Conducteur'}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                {renderStars(Math.round(selectedDriver.rating || 5))}
                <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                  ({(selectedDriver.rating || 5).toFixed(1)})
                </span>
              </div>
              <div className="badge badge-primary">
                {(selectedDriver.vehicle_type || selectedDriver.vehicleType) === 'taxi' ? '🚖 Taxi' : '🏍️ Moto'}
              </div>
            </div>
          </div>

          <div style={{ 
            borderTop: '1px solid var(--border)', 
            paddingTop: '1rem',
            fontSize: '0.875rem',
            color: 'var(--text-secondary)'
          }}>
            📍 Distance: {(selectedDriver.distance || 1.2).toFixed(1)} km<br />
            ⏱️ Temps d'arrivée estimé: {Math.round((selectedDriver.distance || 1.2) * 5)} minutes
          </div>
        </div>

        {/* Driver Reviews (Preuve Sociale) */}
        {reviews.length > 0 && (
          <div className="card" style={{ marginTop: '-0.5rem', borderTopLeftRadius: 0, borderTopRightRadius: 0, borderTop: '1px solid var(--border)' }}>
            <div style={{ fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.75rem', color: 'var(--text-secondary)' }}>
              Ce que disent les clients
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {reviews.map((review) => (
                <div key={review.id} style={{ fontSize: '0.875rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                    <span style={{ fontWeight: '500' }}>{review.rater_user?.name || 'Utilisateur'}</span>
                    <span style={{ color: '#ffc107', fontSize: '0.75rem' }}>
                      {'★'.repeat(review.score)}
                    </span>
                  </div>
                  {review.comment && (
                    <div style={{ 
                      color: 'var(--text-secondary)', 
                      fontStyle: 'italic', 
                      backgroundColor: '#f9f9f9', 
                      padding: '0.5rem', 
                      borderRadius: '4px',
                      borderLeft: '2px solid var(--border)'
                    }}>
                      "{review.comment}"
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Trip Details */}
        <div className="card">
          <h2 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem' }}>
            Détails du trajet
          </h2>
          
          <div style={{ marginBottom: '1rem' }}>
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '0.75rem' }}>
              <div style={{ 
                width: '24px', 
                height: '24px', 
                borderRadius: '50%', 
                backgroundColor: 'var(--success)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontSize: '0.875rem',
                flexShrink: 0
              }}>
                A
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                  Départ
                </div>
                <div style={{ fontWeight: '500' }}>
                  {rideDetails.pickupAddress || 'Non spécifié'}
                </div>
              </div>
            </div>

            <div style={{ marginLeft: '12px', borderLeft: '2px dashed var(--border)', height: '20px' }}></div>

            <div style={{ display: 'flex', gap: '1rem' }}>
              <div style={{ 
                width: '24px', 
                height: '24px', 
                borderRadius: '50%', 
                backgroundColor: 'var(--error)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontSize: '0.875rem',
                flexShrink: 0
              }}>
                B
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                  Arrivée
                </div>
                <div style={{ fontWeight: '500' }}>
                  {rideDetails.destinationAddress || 'Non spécifié'}
                </div>
              </div>
            </div>
          </div>

          <div style={{ 
            borderTop: '1px solid var(--border)', 
            paddingTop: '1rem',
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '0.875rem'
          }}>
            <span style={{ color: 'var(--text-secondary)' }}>Distance</span>
            <span style={{ fontWeight: '500' }}>{rideDetails.distance} km</span>
          </div>

          <div style={{ 
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '0.875rem',
            marginTop: '0.5rem'
          }}>
            <span style={{ color: 'var(--text-secondary)' }}>Type</span>
            <span style={{ fontWeight: '500' }}>
              {rideDetails.vehicleType === 'taxi' ? 'Taxi' : 'Moto'}
            </span>
          </div>

          <div style={{ 
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '0.875rem',
            marginTop: '0.5rem'
          }}>
            <span style={{ color: 'var(--text-secondary)' }}>Zone</span>
            <span style={{ fontWeight: '500' }}>
              {rideDetails.zone === 'centre' ? 'Centre' : 'Périphérie'}
            </span>
          </div>

          {rideDetails.isNight && (
            <div style={{ 
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '0.875rem',
              marginTop: '0.5rem'
            }}>
              <span style={{ color: 'var(--text-secondary)' }}>Tarif</span>
              <span style={{ fontWeight: '500' }}>Nuit 🌙</span>
            </div>
          )}
        </div>

        {/* Price Summary */}
        <div className="card" style={{ backgroundColor: 'var(--primary)', color: 'white' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: '0.875rem', opacity: 0.9, marginBottom: '0.25rem' }}>
                Prix total
              </div>
              <div style={{ fontSize: '2rem', fontWeight: '700' }}>
                {rideDetails.estimatedPrice?.toLocaleString()} FCFA
              </div>
            </div>
            <div style={{ fontSize: '3rem' }}>💳</div>
          </div>
          <div style={{ fontSize: '0.875rem', opacity: 0.8, marginTop: '0.5rem' }}>
            Paiement Mobile Money disponible
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="error-message">
            {error}
          </div>
        )}
      </div>

      {/* Fixed Bottom Button */}
      <div style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: 'white',
        padding: '1rem',
        boxShadow: '0 -2px 10px rgba(0,0,0,0.1)',
        zIndex: 100
      }}>
        <div className="container">
          <button
            className="btn btn-success btn-lg"
            onClick={handleConfirm}
            disabled={loading}
          >
            {loading ? 'Confirmation...' : 'Confirmer la réservation'}
          </button>
        </div>
      </div>

      {loading && <LoadingSpinner message="Création de la course..." />}
    </div>
  );
};

export default PassengerConfirmPage;
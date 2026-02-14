/* eslint-disable no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { submitRating, getNearbyDrivers } from '../services/api';
import Header from '../components/Header';

const DriverRatingPage = () => {
  const navigate = useNavigate();
  const { currentRide, user, setCurrentRide } = useApp();
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleStarClick = (value) => {
    setRating(value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (rating === 0) {
      setError('Veuillez attribuer une note');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Récupération d'un ID conducteur valide
      let validDriverId = currentRide?.driver_id;

      // Si pas d'ID valide (cas du mock '1'), on cherche un vrai conducteur en base
      if (!validDriverId && (!user?.id || user.id === '1')) {
        try {
          // On récupère n'importe quel conducteur disponible pour attribuer la note
          const result = await getNearbyDrivers(4.05, 9.76, 'all');
          if (result.drivers && result.drivers.length > 0) {
            validDriverId = result.drivers[0].id;
          }
        } catch (e) {
          console.warn("Impossible de récupérer un conducteur de secours:", e);
        }
      }

      const ratingData = {
        rideId: currentRide?.id,
        fromDriverId: validDriverId || user?.id, // Doit être un UUID existant dans la table drivers
        // Utiliser l'ID du passager (user_id) de la course
        toUserId: currentRide?.user_id || currentRide?.passenger?.id || '00000000-0000-0000-0000-000000000000',
        score: rating,
        comment: comment,
        type: 'driver_to_passenger'
      };

      await submitRating(ratingData);
      setCurrentRide(null);
      navigate('/driver');
    } catch (err) {
      setError(err.message || 'Erreur lors de l\'envoi de la notation');
    } finally {
      setLoading(false);
    }
  };

  const handleSkip = () => {
    setCurrentRide(null);
    navigate('/driver');
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--background)' }}>
      <Header title="Noter le passager" showBack={false} />
      
      <div className="container" style={{ padding: '1.5rem 1rem' }}>
        {/* Success Message */}
        <div className="success-message" style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>🎉</div>
          <div style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '0.25rem' }}>
            Course terminée avec succès !
          </div>
          <div style={{ fontSize: '0.875rem' }}>
            +{currentRide?.estimatedPrice?.toLocaleString() || 0} FCFA
          </div>
        </div>

        {/* Passenger Info */}
        <div className="card text-center">
          <div className="driver-avatar" style={{ 
            width: '80px', 
            height: '80px', 
            fontSize: '1.5rem',
            margin: '0 auto 1rem'
          }}>
            JD
          </div>
          <div style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '0.5rem' }}>
            {currentRide?.passenger?.name || 'Jean Dupont'}
          </div>
          <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
            Notez votre expérience avec ce passager
          </div>
        </div>

        {/* Star Rating */}
        <form onSubmit={handleSubmit}>
          <div className="card text-center">
            <div style={{ fontSize: '0.875rem', fontWeight: '600', marginBottom: '1rem' }}>
              Attribuez une note
            </div>
            <div className="stars-container" style={{ justifyContent: 'center' }}>
              {[1, 2, 3, 4, 5].map((value) => (
                <span
                  key={value}
                  className={`star ${value <= (hoveredRating || rating) ? 'filled' : ''}`}
                  onClick={() => handleStarClick(value)}
                  onMouseEnter={() => setHoveredRating(value)}
                  onMouseLeave={() => setHoveredRating(0)}
                  role="button"
                  tabIndex={0}
                  aria-label={`${value} étoile${value > 1 ? 's' : ''}`}
                >
                  ★
                </span>
              ))}
            </div>
            {rating > 0 && (
              <div style={{ 
                marginTop: '1rem', 
                fontSize: '0.875rem', 
                color: 'var(--text-secondary)' 
              }}>
                {rating === 5 && '⭐ Excellent passager !'}
                {rating === 4 && '👍 Très bon passager'}
                {rating === 3 && '😊 Bon passager'}
                {rating === 2 && '😐 Passager correct'}
                {rating === 1 && '😞 Expérience difficile'}
              </div>
            )}
          </div>

          {/* Comment */}
          <div className="card">
            <label className="form-label" htmlFor="comment">
              Commentaire (optionnel)
            </label>
            <textarea
              id="comment"
              className="form-textarea"
              placeholder="Partagez votre expérience avec ce passager..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={4}
            />
            <div style={{ 
              fontSize: '0.75rem', 
              color: 'var(--text-secondary)', 
              marginTop: '0.5rem' 
            }}>
              💡 Exemples: "Passager ponctuel et courtois", "À l'heure, agréable", etc.
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            className="btn btn-primary btn-lg"
            disabled={loading || rating === 0}
          >
            {loading ? 'Envoi...' : 'Terminer et noter'}
          </button>

          <button
            type="button"
            className="btn btn-outline"
            onClick={handleSkip}
            style={{ marginTop: '0.75rem' }}
          >
            Passer cette étape
          </button>
        </form>

        {/* Trip Summary */}
        <div className="card" style={{ marginTop: '2rem', backgroundColor: 'rgba(76, 175, 80, 0.05)' }}>
          <div style={{ fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.75rem', color: 'var(--success)' }}>
            Résumé de la course
          </div>
          <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
            <div style={{ marginBottom: '0.5rem' }}>
              📍 {currentRide?.pickupAddress || 'Départ'} → {currentRide?.destinationAddress || 'Arrivée'}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>{currentRide?.distance || 0} km</span>
              <span style={{ fontWeight: '600', color: 'var(--success)' }}>
                {currentRide?.estimatedPrice?.toLocaleString() || 0} FCFA
              </span>
            </div>
          </div>
        </div>

        {/* Next Steps */}
        <div style={{ 
          marginTop: '1.5rem',
          padding: '1rem',
          backgroundColor: 'rgba(26, 35, 126, 0.05)',
          borderRadius: 'var(--radius-md)',
          fontSize: '0.875rem',
          color: 'var(--text-secondary)',
          textAlign: 'center'
        }}>
          <div style={{ marginBottom: '0.5rem' }}>
            Après la notation, vous retournerez au tableau de bord
          </div>
          <div>
            pour accepter de nouvelles courses 🚖
          </div>
        </div>
      </div>
    </div>
  );
};

export default DriverRatingPage;
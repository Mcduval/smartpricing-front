/* eslint-disable no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { submitRating } from '../services/api';
import Header from '../components/Header';

const PassengerRatingPage = () => {
  const navigate = useNavigate();
  const { currentRide, selectedDriver, user, setCurrentRide } = useApp();
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comment, setComment] = useState('');
  const [selectedTags, setSelectedTags] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const quickTags = [
    'Ponctuel',
    'Conduite sécuritaire',
    'Véhicule propre',
    'Courtois',
    'Bon itinéraire'
  ];

  const handleStarClick = (value) => {
    setRating(value);
  };

  const handleTagToggle = (tag) => {
    setSelectedTags(prev =>
      prev.includes(tag)
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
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
      const ratingData = {
        rideId: currentRide?.id || '1',
        fromUserId: user?.id || '1',
        toDriverId: selectedDriver?.id || '1',
        score: rating,
        comment: comment || selectedTags.join(', '),
        type: 'passenger_to_driver',
        tags: selectedTags
      };

      await submitRating(ratingData);
      setCurrentRide(null);
      navigate('/passenger');
    } catch (err) {
      setError(err.message || 'Erreur lors de l\'envoi de la notation');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--background)' }}>
      <Header title="Noter votre course" showBack={false} />
      
      <div className="container" style={{ padding: '1.5rem 1rem' }}>
        {/* Success Message */}
        <div className="success-message" style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>✅</div>
          <div style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '0.25rem' }}>
            Course terminée !
          </div>
          <div style={{ fontSize: '0.875rem' }}>
            Merci d'avoir voyagé avec nous
          </div>
        </div>

        {/* Driver Info */}
        <div className="card text-center">
          <div className="driver-avatar" style={{ 
            width: '80px', 
            height: '80px', 
            fontSize: '1.5rem',
            margin: '0 auto 1rem'
          }}>
            {selectedDriver?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'DR'}
          </div>
          <div style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '0.5rem' }}>
            {selectedDriver?.name || 'Votre conducteur'}
          </div>
          <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
            Comment s'est passée votre course ?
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
                {rating === 5 && '⭐ Excellent !'}
                {rating === 4 && '👍 Très bien'}
                {rating === 3 && '😊 Bien'}
                {rating === 2 && '😐 Moyen'}
                {rating === 1 && '😞 À améliorer'}
              </div>
            )}
          </div>

          {/* Quick Tags */}
          <div className="card">
            <div style={{ fontSize: '0.875rem', fontWeight: '600', marginBottom: '1rem' }}>
              Points positifs (optionnel)
            </div>
            <div className="quick-tags">
              {quickTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  className={`quick-tag ${selectedTags.includes(tag) ? 'active' : ''}`}
                  onClick={() => handleTagToggle(tag)}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {/* Comment */}
          <div className="card">
            <label className="form-label" htmlFor="comment">
              Commentaire (optionnel)
            </label>
            <textarea
              id="comment"
              className="form-textarea"
              placeholder="Partagez votre expérience..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={4}
            />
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
            {loading ? 'Envoi...' : 'Soumettre la notation'}
          </button>

          <button
            type="button"
            className="btn btn-outline"
            onClick={() => navigate('/passenger')}
            style={{ marginTop: '0.75rem' }}
          >
            Passer cette étape
          </button>
        </form>

        {/* Trip Summary */}
        <div style={{ 
          marginTop: '2rem', 
          padding: '1rem',
          backgroundColor: 'rgba(0,0,0,0.02)',
          borderRadius: 'var(--radius-md)',
          fontSize: '0.875rem',
          color: 'var(--text-secondary)',
          textAlign: 'center'
        }}>
          <div style={{ marginBottom: '0.25rem' }}>
            {currentRide?.pickupAddress || 'Départ'} → {currentRide?.destinationAddress || 'Arrivée'}
          </div>
          <div>
            {currentRide?.distance || 0} km • {currentRide?.estimatedPrice?.toLocaleString() || 0} FCFA
          </div>
        </div>
      </div>
    </div>
  );
};

export default PassengerRatingPage;
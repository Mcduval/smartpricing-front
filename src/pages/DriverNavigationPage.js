/* eslint-disable no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { startRide, completeRide } from '../services/api';
import Header from '../components/Header';

const DriverNavigationPage = () => {
  const navigate = useNavigate();
  const { currentRide, setCurrentRide } = useApp();
  const [step, setStep] = useState(1); // 1: going to passenger, 2: going to destination
  const [loading, setLoading] = useState(false);

  if (!currentRide) {
    navigate('/driver');
    return null;
  }

  const handlePickedUp = async () => {
    setLoading(true);
    try {
      if (currentRide?.id) {
        await startRide(currentRide.id);
      }
      setStep(2);
    } catch (err) {
      console.error('Error starting ride:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = async () => {
    setLoading(true);
    try {
      if (currentRide?.id) {
        await completeRide(currentRide.id);
      }
      navigate('/driver/rating');
    } catch (err) {
      console.error('Error completing ride:', err);
    } finally {
      setLoading(false);
    }
  };

  const estimatedDistance = step === 1 ? 1.2 : (currentRide?.distance || 5);
  const estimatedTime = Math.round(estimatedDistance * 5);

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--background)' }}>
      <Header title="Navigation" showBack={false} />
      
      <div className="container" style={{ padding: '1.5rem 1rem' }}>
        {/* Map Placeholder */}
        <div className="map-placeholder" style={{ 
          marginBottom: '1.5rem',
          background: step === 1 
            ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
            : 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
        }}>
          <div>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>
              {step === 1 ? '🗺️' : '🚗'}
            </div>
            <div style={{ fontSize: '1.25rem', fontWeight: '600' }}>
              {step === 1 ? 'Navigation vers le passager' : 'Navigation vers la destination'}
            </div>
            <div style={{ fontSize: '0.875rem', opacity: 0.8, marginTop: '0.5rem' }}>
              GPS actif • Trajet optimal
            </div>
          </div>
        </div>

        {/* Progress Indicator */}
        <div className="card" style={{ marginBottom: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
            <div style={{ 
              flex: 1, 
              textAlign: 'center',
              opacity: step >= 1 ? 1 : 0.5
            }}>
              <div style={{ 
                width: '40px', 
                height: '40px', 
                borderRadius: '50%',
                backgroundColor: step >= 1 ? 'var(--success)' : 'var(--border)',
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 0.5rem',
                fontSize: '1.25rem'
              }}>
                {step > 1 ? '✓' : '1'}
              </div>
              <div style={{ fontSize: '0.75rem', fontWeight: '500' }}>
                Récupérer<br/>le passager
              </div>
            </div>

            <div style={{ 
              flex: 0.5, 
              display: 'flex', 
              alignItems: 'center',
              justifyContent: 'center',
              paddingBottom: '1.5rem'
            }}>
              <div style={{ 
                width: '100%', 
                height: '2px', 
                backgroundColor: step >= 2 ? 'var(--success)' : 'var(--border)'
              }}></div>
            </div>

            <div style={{ 
              flex: 1, 
              textAlign: 'center',
              opacity: step >= 2 ? 1 : 0.5
            }}>
              <div style={{ 
                width: '40px', 
                height: '40px', 
                borderRadius: '50%',
                backgroundColor: step >= 2 ? 'var(--success)' : 'var(--border)',
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 0.5rem',
                fontSize: '1.25rem'
              }}>
                {step > 2 ? '✓' : '2'}
              </div>
              <div style={{ fontSize: '0.75rem', fontWeight: '500' }}>
                Destination
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Info */}
        <div className="card">
          <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
            {step === 1 ? 'Direction' : 'Destination finale'}
          </div>
          
          <div style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1rem' }}>
            {step === 1 
              ? (currentRide.pickupAddress || 'Point de prise en charge')
              : (currentRide.destinationAddress || 'Destination')
            }
          </div>

          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: '1fr 1fr', 
            gap: '1rem',
            padding: '1rem',
            backgroundColor: 'rgba(0,0,0,0.02)',
            borderRadius: 'var(--radius-sm)'
          }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                Distance
              </div>
              <div style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--primary)' }}>
                {estimatedDistance.toFixed(1)} km
              </div>
            </div>
            
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                Temps estimé
              </div>
              <div style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--primary)' }}>
                {estimatedTime} min
              </div>
            </div>
          </div>
        </div>

        {/* Passenger Info */}
        <div className="card">
          <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
            Passager
          </div>
          
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <div className="driver-avatar" style={{ width: '50px', height: '50px', fontSize: '1rem' }}>
              JD
            </div>
            
            <div>
              <div style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '0.25rem' }}>
                {currentRide.passenger?.name || 'Jean Dupont'}
              </div>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                ⭐ {(currentRide.passenger?.rating || 4.8).toFixed(1)}
              </div>
            </div>
          </div>
        </div>

        {/* Trip Details */}
        {step === 2 && (
          <div className="card" style={{ backgroundColor: 'rgba(76, 175, 80, 0.1)', borderLeft: '4px solid var(--success)' }}>
            <div style={{ fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem', color: 'var(--success)' }}>
              Course en cours
            </div>
            <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
              Prix: {currentRide.estimatedPrice?.toLocaleString() || 0} FCFA
            </div>
          </div>
        )}

        {/* Action Buttons */}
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
            {step === 1 && (
              <>
                <button
                  className="btn btn-success btn-lg"
                  onClick={handlePickedUp}
                  disabled={loading}
                  style={{ marginBottom: '0.75rem' }}
                >
                  {loading ? 'Confirmation...' : "✅ J'ai récupéré le passager"}
                </button>
                <button className="btn btn-outline">
                  📞 Appeler le passager
                </button>
              </>
            )}

            {step === 2 && (
              <>
                <button
                  className="btn btn-success btn-lg"
                  onClick={handleComplete}
                  disabled={loading}
                  style={{ marginBottom: '0.75rem' }}
                >
                  {loading ? 'Finalisation...' : '🏁 Course terminée'}
                </button>
                <button className="btn btn-outline">
                  📞 Contacter le passager
                </button>
              </>
            )}
          </div>
        </div>

        {/* Bottom Spacing */}
        <div style={{ height: '140px' }}></div>
      </div>
    </div>
  );
};

export default DriverNavigationPage;
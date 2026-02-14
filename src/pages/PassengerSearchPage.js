/* eslint-disable no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { estimatePrice, getNearbyDrivers } from '../services/api';
import Header from '../components/Header';
import LoadingSpinner from '../components/LoadingSpinner';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Correction pour les icônes Leaflet dans React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

// Composants définis en dehors pour éviter les re-rendus inutiles et les erreurs de contexte
const MapClickHandler = ({ onLocationSelect }) => {
  useMapEvents({
    click: (e) => {
      onLocationSelect(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
};

const RecenterMap = ({ lat, lng }) => {
  const map = useMap();
  useEffect(() => {
    if (lat && lng) map.setView([lat, lng], map.getZoom());
  }, [lat, lng, map]);
  return null;
};

const PassengerSearchPage = () => {
  const navigate = useNavigate();
  const { updateRideDetails } = useApp();
  
  const [formData, setFormData] = useState({
    pickupAddress: '',
    destinationAddress: '',
    distance: 5,
    vehicleType: 'taxi',
    isNight: (new Date().getHours() >= 18 || new Date().getHours() < 6),
    zone: 'centre',
    pickupLat: null,
    pickupLng: null,
    destinationLat: null,
    destinationLng: null
  });
  const [activeField, setActiveField] = useState('destination'); // 'pickup' ou 'destination'
  
  const [estimatedPrice, setEstimatedPrice] = useState(null);
  const [priceBreakdown, setPriceBreakdown] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const typingTimeoutRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [availableDrivers, setAvailableDrivers] = useState([]);

  // Fonction utilitaire pour obtenir l'adresse depuis les coordonnées
  const getAddressFromCoords = async (lat, lng) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
      );
      const data = await response.json();
      if (data && data.display_name) {
        return data.display_name.split(',').slice(0, 2).join(',');
      }
      return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
    } catch (err) {
      console.error("Erreur de géocodage:", err);
      return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
    }
  };

  // Gestionnaire de clic sur la carte
  const handleMapClick = async (lat, lng) => {
    const address = await getAddressFromCoords(lat, lng);

    if (activeField === 'pickup') {
      setFormData(prev => ({
        ...prev,
        pickupAddress: address,
        pickupLat: lat,
        pickupLng: lng
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        destinationAddress: address,
        destinationLat: lat,
        destinationLng: lng
      }));
    }
  };

  // Calcul de la distance (Formule de Haversine)
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    if (!lat1 || !lon1 || !lat2 || !lon2) return 0;
    
    const R = 6371; // Rayon de la terre en km
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const d = R * c; // Distance en km
    return parseFloat((d * 1.4).toFixed(1)); // Facteur 1.4 pour estimer la distance routière
  };

  // Mise à jour automatique de la distance
  useEffect(() => {
    if (formData.pickupLat && formData.pickupLng && formData.destinationLat && formData.destinationLng) {
      const dist = calculateDistance(
        formData.pickupLat,
        formData.pickupLng,
        formData.destinationLat,
        formData.destinationLng
      );
      setFormData(prev => ({ ...prev, distance: dist }));
    }
  }, [formData.pickupLat, formData.pickupLng, formData.destinationLat, formData.destinationLng]);

  // Détection automatique de la zone (Centre vs Périphérie)
  useEffect(() => {
    if (formData.pickupLat && formData.pickupLng) {
      // Centre de Douala (Akwa)
      const centerLat = 4.0421;
      const centerLng = 9.6989;
      const radiusKm = 5; // Rayon du centre-ville
      
      const R = 6371;
      const dLat = (formData.pickupLat - centerLat) * (Math.PI / 180);
      const dLon = (formData.pickupLng - centerLng) * (Math.PI / 180);
      const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                Math.cos(centerLat * (Math.PI/180)) * Math.cos(formData.pickupLat * (Math.PI/180)) * 
                Math.sin(dLon/2) * Math.sin(dLon/2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
      const dist = R * c;
      
      // Backend attend 'périphérie' avec accent pour la réduction
      const detectedZone = dist <= radiusKm ? 'centre' : 'périphérie';
      
      setFormData(prev => ({ ...prev, zone: detectedZone }));
    }
  }, [formData.pickupLat, formData.pickupLng]);

  // Géolocalisation automatique au chargement
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(async (position) => {
        const { latitude, longitude } = position.coords;
        
        // Mise à jour des coordonnées
        setFormData(prev => ({
          ...prev,
          pickupLat: latitude,
          pickupLng: longitude
        }));

        // Récupérer les conducteurs à proximité
        try {
          const result = await getNearbyDrivers(latitude, longitude, 'all');
          setAvailableDrivers(result.drivers || []);
        } catch (err) {
          console.error("Erreur chargement conducteurs:", err);
        }

        // Reverse Geocoding pour obtenir l'adresse (via OpenStreetMap Nominatim)
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
          );
          const data = await response.json();
          
          if (data && data.display_name) {
            // On simplifie l'adresse (2 premiers éléments)
            const simpleAddress = data.display_name.split(',').slice(0, 2).join(',');
            setFormData(prev => ({
              ...prev,
              pickupAddress: simpleAddress
            }));
          }
        } catch (err) {
          console.error("Erreur de géocodage:", err);
          // Fallback si l'API échoue
          setFormData(prev => ({
            ...prev,
            pickupAddress: `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`
          }));
        }
      }, (err) => {
        console.error("Erreur de géolocalisation:", err);
      });
    }
  }, []);

  const fetchAddressSuggestions = async (query) => {
    try {
      // Recherche limitée à la zone du Cameroun/Douala pour la pertinence
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5&countrycodes=cm`
      );
      const data = await response.json();
      setSuggestions(data);
      setShowSuggestions(true);
    } catch (err) {
      console.error("Erreur de recherche d'adresse:", err);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));

    // Logique d'autocomplétion pour l'adresse d'arrivée
    if (name === 'destinationAddress') {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      if (value.length > 2) {
        typingTimeoutRef.current = setTimeout(() => {
          fetchAddressSuggestions(value);
        }, 500); // Délai de 500ms pour éviter trop d'appels API
      } else {
        setSuggestions([]);
        setShowSuggestions(false);
      }
    }
  };

  const handleSelectSuggestion = (suggestion) => {
    setFormData(prev => ({
      ...prev,
      destinationAddress: suggestion.display_name.split(',').slice(0, 3).join(','), // Adresse simplifiée
      destinationLat: parseFloat(suggestion.lat),
      destinationLng: parseFloat(suggestion.lon)
    }));
    setShowSuggestions(false);
  };

  // Création d'icônes personnalisées pour les conducteurs
  const getDriverIcon = (type) => {
    return L.divIcon({
      html: `<div style="font-size: 24px; filter: drop-shadow(0 2px 2px rgba(0,0,0,0.3));">${type === 'taxi' ? '🚖' : '🏍️'}</div>`,
      className: 'custom-driver-icon',
      iconSize: [30, 30],
      iconAnchor: [15, 15]
    });
  };

  const handleVehicleSelect = (type) => {
    setFormData(prev => ({ ...prev, vehicleType: type }));
  };

  const handleEstimate = async (e) => {
    e.preventDefault();
    
    if (!formData.pickupAddress || !formData.destinationAddress) {
      setError('Veuillez renseigner les adresses de départ et d\'arrivée');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await estimatePrice({
        distance: parseFloat(formData.distance),
        vehicleType: formData.vehicleType,
        isNight: formData.isNight,
        zone: formData.zone
      });
      
      const price = result.recommendedPrice || result.price;
      setEstimatedPrice(price);
      setPriceBreakdown(result.breakdown || []);
      updateRideDetails({
        ...formData,
        estimatedPrice: price,
        breakdown: result.breakdown
      });
    } catch (err) {
      setError(err.message || 'Erreur lors du calcul du prix');
    } finally {
      setLoading(false);
    }
  };

  const handleViewDrivers = () => {
    navigate('/passenger/drivers');
  };

  const handleViewRides = () => {
    navigate('/passenger/rides');
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--background)' }}>
      <Header title="Nouvelle course" showBack backPath="/" />
      
      <div className="container" style={{ padding: '1.5rem 1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem' }}>
          <button 
            className="btn btn-outline btn-sm" 
            onClick={handleViewRides}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          >
            📜 Mes courses
          </button>
        </div>

        {/* Carte Interactive */}
        <div className="map-container" style={{ 
          height: '250px', 
          backgroundColor: '#e0e0e0', 
          borderRadius: '12px',
          marginBottom: '1.5rem',
          overflow: 'hidden',
          border: '1px solid var(--border)',
          position: 'relative',
          zIndex: 1
        }}>
          <MapContainer 
            center={[formData.pickupLat || 4.0511, formData.pickupLng || 9.7679]} 
            zoom={13} 
            style={{ height: '100%', width: '100%' }}
          >
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            {formData.pickupLat && <Marker position={[formData.pickupLat, formData.pickupLng]} />}
            {formData.destinationLat && <Marker position={[formData.destinationLat, formData.destinationLng]} />}
            
            {/* Affichage des conducteurs disponibles */}
            {availableDrivers.map((driver) => (
              <Marker
                key={driver.id}
                position={[driver.location?.lat || 0, driver.location?.lng || 0]}
                icon={getDriverIcon(driver.vehicleType || driver.vehicle_type)}
              >
                <Popup>
                  <div style={{ fontWeight: 'bold' }}>{driver.name}</div>
                  <div>{driver.vehicleType === 'taxi' ? 'Taxi' : 'Moto'} • ⭐ {driver.rating}</div>
                  <div style={{ fontSize: '0.85em', color: '#666' }}>À {(driver.distance || 0).toFixed(1)} km</div>
                </Popup>
              </Marker>
            ))}

            <MapClickHandler onLocationSelect={handleMapClick} />
            <RecenterMap lat={formData.pickupLat} lng={formData.pickupLng} />
          </MapContainer>
          
          <div style={{
            position: 'absolute',
            bottom: '10px',
            left: '50%',
            transform: 'translateX(-50%)',
            backgroundColor: 'rgba(255,255,255,0.9)',
            padding: '4px 12px',
            borderRadius: '20px',
            fontSize: '0.75rem',
            fontWeight: '600',
            zIndex: 1000,
            boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
          }}>
            {activeField === 'pickup' ? '📍 Cliquez pour définir le départ' : '🏁 Cliquez pour définir l\'arrivée'}
          </div>
        </div>

        <form onSubmit={handleEstimate}>
          {/* Pickup Address */}
          <div className="form-group">
            <label className="form-label" htmlFor="pickupAddress">
              Adresse de départ
            </label>
            <input
              type="text"
              id="pickupAddress"
              name="pickupAddress"
              className="form-input"
              placeholder="Ex: Bonapriso, Douala"
              value={formData.pickupAddress}
              onChange={handleInputChange}
              onFocus={() => setActiveField('pickup')}
              style={{ borderColor: activeField === 'pickup' ? 'var(--primary)' : '' }}
              required
            />
          </div>

          {/* Destination Address */}
          <div className="form-group" style={{ position: 'relative' }}>
            <label className="form-label" htmlFor="destinationAddress">
              Adresse d'arrivée
            </label>
            <input
              type="text"
              id="destinationAddress"
              name="destinationAddress"
              className="form-input"
              placeholder="Ex: Akwa, Douala"
              value={formData.destinationAddress}
              onChange={handleInputChange}
              onFocus={() => setActiveField('destination')}
              style={{ borderColor: activeField === 'destination' ? 'var(--primary)' : '' }}
              autoComplete="off"
              required
            />
            
            {/* Liste des suggestions */}
            {showSuggestions && suggestions.length > 0 && (
              <ul style={{
                position: 'absolute',
                top: '100%',
                left: 0,
                right: 0,
                backgroundColor: 'white',
                border: '1px solid var(--border)',
                borderRadius: '0 0 8px 8px',
                zIndex: 100,
                maxHeight: '200px',
                overflowY: 'auto',
                boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                listStyle: 'none',
                padding: 0,
                margin: 0
              }}>
                {suggestions.map((item) => (
                  <li 
                    key={item.place_id}
                    onClick={() => handleSelectSuggestion(item)}
                    style={{
                      padding: '10px 12px',
                      borderBottom: '1px solid #eee',
                      cursor: 'pointer',
                      fontSize: '0.875rem'
                    }}
                    onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#f5f5f5'}
                    onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'white'}
                  >
                    {item.display_name}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Vehicle Type */}
          <div className="form-group">
            <label className="form-label">Type de véhicule</label>
            <div className="vehicle-selector">
              <div
                className={`vehicle-option ${formData.vehicleType === 'taxi' ? 'active' : ''}`}
                onClick={() => handleVehicleSelect('taxi')}
                role="button"
                tabIndex={0}
              >
                <div className="vehicle-icon">🚖</div>
                <div className="vehicle-label">Taxi</div>
              </div>
              <div
                className={`vehicle-option ${formData.vehicleType === 'moto' ? 'active' : ''}`}
                onClick={() => handleVehicleSelect('moto')}
                role="button"
                tabIndex={0}
              >
                <div className="vehicle-icon">🏍️</div>
                <div className="vehicle-label">Moto</div>
              </div>
            </div>
          </div>

          {/* Distance Display (Auto-calculated) */}
          <div className="form-group">
            <label className="form-label">
              Distance estimée du trajet
            </label>
            <div className="form-input" style={{ backgroundColor: '#f5f5f5', color: 'var(--text-primary)', fontWeight: '500' }}>
              {formData.distance > 0 ? `${formData.distance} km` : 'Sélectionnez le départ et l\'arrivée'}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
              Calculée automatiquement (estimation routière)
            </div>
          </div>

      {/* Day/Night Indicator (Automatic) */}
          <div className="form-group">
        <label className="form-label">Période de la journée</label>
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          padding: '0.75rem', 
          backgroundColor: formData.isNight ? '#1a237e' : '#fff3e0',
          color: formData.isNight ? 'white' : '#e65100',
          borderRadius: '8px',
          border: formData.isNight ? 'none' : '1px solid #ffe0b2'
        }}>
          <div style={{ fontSize: '1.5rem', marginRight: '0.75rem' }}>
            {formData.isNight ? '🌙' : '☀️'}
          </div>
          <div>
            <div style={{ fontWeight: '600' }}>
              {formData.isNight ? 'Mode Nuit' : 'Mode Jour'}
            </div>
            <div style={{ fontSize: '0.75rem', opacity: 0.9 }}>
              {formData.isNight 
                ? 'Majoration de nuit appliquée (18h - 06h)' 
                : 'Tarif standard (06h - 18h)'}
            </div>
          </div>
        </div>
          </div>

          {/* Zone Display (Automatic) */}
          <div className="form-group">
            <label className="form-label">Zone (Détectée automatiquement)</label>
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              padding: '0.75rem', 
              backgroundColor: '#f5f5f5',
              borderRadius: '8px',
              border: '1px solid var(--border)'
            }}>
              <div style={{ fontSize: '1.5rem', marginRight: '0.75rem' }}>
                {formData.zone === 'centre' ? '🏙️' : '🌳'}
              </div>
              <div>
                <div style={{ fontWeight: '600' }}>
                  {formData.zone === 'centre' ? 'Centre-ville' : 'Périphérie'}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                  {formData.zone === 'centre' 
                    ? 'Zone centrale (Tarif standard +10%)' 
                    : 'Zone périphérique (Réduction -5%)'}
                </div>
              </div>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          {/* Estimate Button */}
          {!estimatedPrice && (
            <button
              type="submit"
              className="btn btn-secondary btn-lg"
              disabled={loading}
            >
              {loading ? 'Calcul en cours...' : 'Estimer le prix'}
            </button>
          )}
        </form>

        {/* Loading Spinner */}
        {loading && <LoadingSpinner message="Calcul du prix..." />}

        {/* Price Display */}
        {estimatedPrice && !loading && (
          <div className="price-display" style={{ marginTop: '2rem' }}>
            <div className="price-label">Prix estimé</div>
            <div className="price-amount">{estimatedPrice.toLocaleString()} FCFA</div>
            
            {/* Affichage du détail du prix (Breakdown) */}
            {priceBreakdown && priceBreakdown.length > 0 && (
              <div style={{ 
                backgroundColor: 'rgba(255, 255, 255, 0.15)', 
                borderRadius: '8px', 
                padding: '1rem', 
                margin: '1rem 0',
                textAlign: 'left'
              }}>
                {priceBreakdown.map((item, index) => (
                  <div key={index} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem', fontSize: '0.85rem' }}>
                    <span style={{ opacity: 0.9 }}>{item.label}</span>
                    <span style={{ fontWeight: '600' }}>{item.value > 0 && index > 0 ? '+' : ''}{item.value} F</span>
                  </div>
                ))}
              </div>
            )}

            <div className="price-details">
              {formData.distance} km • {formData.vehicleType === 'taxi' ? 'Taxi' : 'Moto'} • {formData.zone}
            </div>
            <button
              className="btn btn-lg"
              onClick={handleViewDrivers}
              style={{
                backgroundColor: 'white',
                color: 'var(--primary)',
                marginTop: '1.5rem'
              }}
            >
              Voir les conducteurs disponibles
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default PassengerSearchPage;
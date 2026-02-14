/* eslint-disable no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { loginUser, registerUser } from '../services/api';
import Header from '../components/Header';
import LoadingSpinner from '../components/LoadingSpinner';

const AuthPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { setUser } = useApp();
  
  // Récupérer le rôle depuis l'état de navigation ou par défaut 'passenger'
  const initialRole = location.state?.role || 'passenger';
  
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState(initialRole);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    password: '',
    vehicleType: 'taxi',
    vehiclePlate: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccessMessage(null);

    try {
      let response;
      if (isLogin) {
        response = await loginUser({
          phone: formData.phone,
          password: formData.password,
          role
        });
      } else {
        response = await registerUser({
          ...formData,
          role
        });
      }

      if (response.success) {
        if (isLogin) {
          // Sauvegarder le token JWT pour les futures requêtes
          if (response.token) localStorage.setItem('token', response.token);
          
          setUser(response.user);
          // Redirection selon le rôle
          if (role === 'driver') {
            navigate('/driver');
          } else {
            navigate('/passenger');
          }
        } else {
          setIsLogin(true);
          setSuccessMessage("Inscription réussie ! Veuillez vous connecter.");
          setFormData(prev => ({ ...prev, password: '' }));
        }
      }
    } catch (err) {
      setError(err.message || "Une erreur est survenue");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--background)' }}>
      <Header title={isLogin ? "Connexion" : "Inscription"} showBack backPath="/" />
      
      <div className="container" style={{ padding: '2rem 1rem' }}>
        <div className="card">
          {/* Role Switcher */}
          <div style={{ display: 'flex', marginBottom: '1.5rem', backgroundColor: '#f0f0f0', borderRadius: '8px', padding: '4px' }}>
            <button
              style={{ flex: 1, padding: '8px', borderRadius: '6px', border: 'none', background: role === 'passenger' ? 'white' : 'transparent', fontWeight: role === 'passenger' ? 'bold' : 'normal', boxShadow: role === 'passenger' ? '0 2px 4px rgba(0,0,0,0.1)' : 'none' }}
              onClick={() => setRole('passenger')}
            >
              Passager
            </button>
            <button
              style={{ flex: 1, padding: '8px', borderRadius: '6px', border: 'none', background: role === 'driver' ? 'white' : 'transparent', fontWeight: role === 'driver' ? 'bold' : 'normal', boxShadow: role === 'driver' ? '0 2px 4px rgba(0,0,0,0.1)' : 'none' }}
              onClick={() => setRole('driver')}
            >
              Conducteur
            </button>
          </div>

          <h2 style={{ textAlign: 'center', marginBottom: '1.5rem', color: 'var(--primary)' }}>
            {isLogin ? `Bienvenue ${role === 'driver' ? 'Chauffeur' : ''}` : `Créer un compte ${role === 'driver' ? 'Chauffeur' : ''}`}
          </h2>

          <form onSubmit={handleSubmit}>
            {!isLogin && (
              <div className="form-group">
                <label className="form-label">Nom complet</label>
                <input
                  type="text"
                  name="name"
                  className="form-input"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Numéro de téléphone</label>
              <input
                type="tel"
                name="phone"
                className="form-input"
                placeholder="Ex: 699000000"
                value={formData.phone}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Mot de passe</label>
              <input
                type="password"
                name="password"
                className="form-input"
                value={formData.password}
                onChange={handleChange}
                required
              />
            </div>

            {/* Champs spécifiques conducteur à l'inscription */}
            {!isLogin && role === 'driver' && (
              <>
                <div className="form-group">
                  <label className="form-label">Type de véhicule</label>
                  <select name="vehicleType" className="form-select" value={formData.vehicleType} onChange={handleChange}>
                    <option value="taxi">Taxi</option>
                    <option value="moto">Moto</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Immatriculation</label>
                  <input
                    type="text"
                    name="vehiclePlate"
                    className="form-input"
                    placeholder="Ex: LT-123-AB"
                    value={formData.vehiclePlate}
                    onChange={handleChange}
                    required
                  />
                </div>
              </>
            )}

            {error && <div className="error-message">{error}</div>}
            {successMessage && <div className="success-message">{successMessage}</div>}

            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <LoadingSpinner /> : (isLogin ? "Se connecter" : "S'inscrire")}
            </button>
          </form>

          <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
            <button 
              className="btn-outline" 
              style={{ border: 'none', textDecoration: 'underline', fontSize: '0.9rem' }}
              onClick={() => setIsLogin(!isLogin)}
            >
              {isLogin ? "Pas encore de compte ? S'inscrire" : "Déjà un compte ? Se connecter"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;

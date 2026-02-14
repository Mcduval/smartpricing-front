import React, { createContext, useContext, useReducer, useCallback } from 'react';

const AppContext = createContext();

// Initial state
const initialState = {
  user: JSON.parse(localStorage.getItem('user')) || null, // Charger depuis le stockage local
  currentRide: null,
  selectedDriver: null,
  rideDetails: {
    pickupAddress: '',
    destinationAddress: '',
    distance: 5,
    vehicleType: 'taxi',
    isNight: false,
    zone: 'centre',
    estimatedPrice: null,
  },
  loading: false,
  error: null,
};

// Action types
const SET_USER = 'SET_USER';
const SET_CURRENT_RIDE = 'SET_CURRENT_RIDE';
const SET_SELECTED_DRIVER = 'SET_SELECTED_DRIVER';
const UPDATE_RIDE_DETAILS = 'UPDATE_RIDE_DETAILS';
const SET_LOADING = 'SET_LOADING';
const SET_ERROR = 'SET_ERROR';
const LOGOUT = 'LOGOUT';

// Reducer
const appReducer = (state, action) => {
  switch (action.type) {
    case SET_USER:
      return { ...state, user: action.payload };
    
    case SET_CURRENT_RIDE:
      return { ...state, currentRide: action.payload };
    
    case SET_SELECTED_DRIVER:
      return { ...state, selectedDriver: action.payload };
    
    case UPDATE_RIDE_DETAILS:
      return {
        ...state,
        rideDetails: { ...state.rideDetails, ...action.payload }
      };
    
    case SET_LOADING:
      return { ...state, loading: action.payload };
    
    case SET_ERROR:
      return { ...state, error: action.payload, loading: false };
    
    case LOGOUT:
      return { ...initialState };
    
    default:
      return state;
  }
};

// Provider component
export const AppProvider = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Actions
  const setUser = useCallback((user) => {
    localStorage.setItem('user', JSON.stringify(user)); // Sauvegarder
    dispatch({ type: SET_USER, payload: user });
  }, []);

  const setCurrentRide = useCallback((ride) => {
    dispatch({ type: SET_CURRENT_RIDE, payload: ride });
  }, []);

  const setSelectedDriver = useCallback((driver) => {
    dispatch({ type: SET_SELECTED_DRIVER, payload: driver });
  }, []);

  const updateRideDetails = useCallback((details) => {
    dispatch({ type: UPDATE_RIDE_DETAILS, payload: details });
  }, []);

  const setLoading = useCallback((loading) => {
    dispatch({ type: SET_LOADING, payload: loading });
  }, []);

  const setError = useCallback((error) => {
    dispatch({ type: SET_ERROR, payload: error });
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('user'); // Supprimer
    localStorage.removeItem('token'); // Supprimer le token de sécurité
    dispatch({ type: LOGOUT });
  }, []);

  const login = useCallback((userData) => {
    // Mock login - in real app, this would call an API
    const user = {
      id: userData.id || '1',
      name: userData.name || 'Utilisateur',
      type: userData.type || 'passenger',
      phone: userData.phone || '+237 6XX XX XX XX',
      rating: userData.rating || 5.0,
    };
    setUser(user);
  }, [setUser]);

  const value = {
    ...state,
    setUser,
    setCurrentRide,
    setSelectedDriver,
    updateRideDetails,
    setLoading,
    setError,
    login,
    logout,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

// Custom hook to use the context
export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

export default AppContext;
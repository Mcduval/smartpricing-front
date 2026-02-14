// const API_BASE_URL = 'https://smartpricing-api.onrender.com';
const API_BASE_URL = process.env.NODE_ENV === 'development' 
  ? 'http://localhost:3001' 
  : 'https://smartpricing-api.onrender.com';

// Helper function to handle API responses
const handleResponse = async (response) => {
  if (!response.ok) {
    const error = await response.json().catch(() => ({
      message: 'Une erreur est survenue'
    }));
    throw new Error(error.message || `Erreur HTTP: ${response.status}`);
  }
  return response.json();
};

// Helper function to make API calls
const apiCall = async (endpoint, options = {}) => {
  const token = localStorage.getItem('token');
  
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers,
      ...options,
    });
    return handleResponse(response);
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};

// Auth APIs
export const loginUser = (credentials) => {
  return apiCall('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  });
};

export const registerUser = (userData) => {
  return apiCall('/auth/register', {
    method: 'POST',
    body: JSON.stringify(userData),
  });
};

// User APIs
export const getUsers = () => {
  return apiCall('/users');
};

export const getUserById = (id) => {
  return apiCall(`/users/${id}`);
};

export const getUserRides = (userId) => {
  return apiCall(`/rides/user/${userId}`);
};

export const getDriverRides = (driverId) => {
  return apiCall(`/rides/driver/${driverId}`);
};

// Driver APIs
export const getNearbyDrivers = (lat, lng, vehicleType) => {
  const params = new URLSearchParams({
    lat: lat.toString(),
    lng: lng.toString(),
    vehicleType: vehicleType || 'taxi'
  });
  return apiCall(`/drivers/nearby?${params}`);
};

// Price Estimation API
export const estimatePrice = (data) => {
  return apiCall('/estimate', {
    method: 'POST',
    body: JSON.stringify(data),
  });
};

// Ride APIs
export const createRide = (data) => {
  return apiCall('/rides', {
    method: 'POST',
    body: JSON.stringify({
      userId: data.passengerId,
      driverId: data.driverId,
      startLocation: { 
        address: data.pickupAddress,
        lat: data.pickupLat,
        lng: data.pickupLng
      },
      endLocation: { 
        address: data.destinationAddress,
        lat: data.destinationLat,
        lng: data.destinationLng
      },
      distance: data.distance,
      price: data.estimatedPrice,
      vehicleType: data.vehicleType,
      zone: data.zone,
      breakdown: data.breakdown
    }),
  });
};

export const getRideById = (id) => {
  return apiCall(`/rides/${id}`);
};

export const startRide = (id) => {
  return apiCall(`/rides/${id}/start`, {
    method: 'PATCH',
  });
};

export const completeRide = (id) => {
  return apiCall(`/rides/${id}/complete`, {
    method: 'PATCH',
  });
};

export const cancelRide = (id) => {
  return apiCall(`/rides/${id}/cancel`, {
    method: 'PATCH',
  });
};

export const acceptRide = (id) => {
  return apiCall(`/rides/${id}/accept`, {
    method: 'PATCH',
  });
};

export const rejectRide = (id) => {
  return apiCall(`/rides/${id}/reject`, {
    method: 'PATCH',
  });
};

// Rating API
export const submitRating = (data) => {
  return apiCall('/ratings', {
    method: 'POST',
    body: JSON.stringify(data),
  });
};

export const getDriverRatings = (driverId) => {
  return apiCall(`/ratings/driver/${driverId}`);
};

export const getUserRatings = (userId) => {
  return apiCall(`/ratings/user/${userId}`);
};

export const getPendingRides = async (driverId) => {
  const query = driverId ? `?driverId=${driverId}` : '';
  const data = await apiCall(`/rides/pending${query}`);
  // Mapper les données du backend vers le format attendu par le frontend
  return data.rides.map(ride => ({
    id: ride.id,
    pickupAddress: ride.start_location?.address || ride.start_location,
    destinationAddress: ride.end_location?.address || ride.end_location,
    distance: ride.distance,
    estimatedPrice: ride.price,
    passenger: ride.passenger,
    status: ride.status,
    driver_id: ride.driver_id,
    user_id: ride.user_id
  }));
};

const apiService = {
  loginUser,
  registerUser,
  getUsers,
  getUserById,
  getUserRides,
  getDriverRides,
  getNearbyDrivers,
  estimatePrice,
  createRide,
  getRideById,
  startRide,
  completeRide,
  cancelRide,
  acceptRide,
  rejectRide,
  submitRating,
  getDriverRatings,
  getUserRatings,
  getPendingRides,
};

export default apiService;
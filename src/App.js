import React, { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import ErrorBoundary from './components/ErrorBoundary';
import LoadingSpinner from './components/LoadingSpinner';
import Chatbot from './components/Chatbot';

// Lazy load pages for better performance
const HomePage = lazy(() => import('./pages/HomePage'));
const AuthPage = lazy(() => import('./pages/AuthPage'));
const PassengerSearchPage = lazy(() => import('./pages/PassengerSearchPage'));
const PassengerDriversPage = lazy(() => import('./pages/PassengerDriversPage'));
const PassengerConfirmPage = lazy(() => import('./pages/PassengerConfirmPage'));
const PassengerRidesPage = lazy(() => import('./pages/PassengerRidesPage'));
const PassengerTrackingPage = lazy(() => import('./pages/PassengerTrackingPage'));
const PassengerRatingPage = lazy(() => import('./pages/PassengerRatingPage'));
const DriverDashboardPage = lazy(() => import('./pages/DriverDashboardPage'));
const DriverNavigationPage = lazy(() => import('./pages/DriverNavigationPage'));
const DriverRatingPage = lazy(() => import('./pages/DriverRatingPage'));
const DriverRidesPage = lazy(() => import('./pages/DriverRidesPage'));

function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <Router>
          <Suspense fallback={<LoadingSpinner />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/auth" element={<AuthPage />} />
              <Route path="/passenger" element={<PassengerSearchPage />} />
              <Route path="/passenger/drivers" element={<PassengerDriversPage />} />
              <Route path="/passenger/confirm" element={<PassengerConfirmPage />} />
              <Route path="/passenger/rides" element={<PassengerRidesPage />} />
              <Route path="/passenger/tracking" element={<PassengerTrackingPage />} />
              <Route path="/passenger/rating" element={<PassengerRatingPage />} />
              <Route path="/driver" element={<DriverDashboardPage />} />
              <Route path="/driver/navigation" element={<DriverNavigationPage />} />
              <Route path="/driver/rating" element={<DriverRatingPage />} />
              <Route path="/driver/rides" element={<DriverRidesPage />} />
            </Routes>
            <Chatbot />
          </Suspense>
        </Router>
      </AppProvider>
    </ErrorBoundary>
  );
}

export default App;
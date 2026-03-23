import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import POS from './pages/POS';
import Login from './pages/Login';
import KDS from './pages/KDS';
import Inventory from './pages/Inventory';
import RoomDashboard from './pages/RoomDashboard';
import CheckoutPage from './pages/CheckoutPage';
import BookingCalendar from './pages/BookingCalendar';
import Analytics from './pages/Analytics';
import Landing from './pages/Landing';
import { Toaster } from 'react-hot-toast';

const hasAuthToken = () => Boolean(localStorage.getItem('token'));

const ProtectedRoute = ({ children }) => {
  if (!hasAuthToken()) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

const PublicRoute = ({ children }) => {
  if (hasAuthToken()) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route
          path="/login"
          element={(
            <PublicRoute>
              <Login />
            </PublicRoute>
          )}
        />
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/pos" element={<ProtectedRoute><POS /></ProtectedRoute>} />
        <Route path="/kitchen" element={<ProtectedRoute><KDS /></ProtectedRoute>} />
        <Route path="/inventory" element={<ProtectedRoute><Inventory /></ProtectedRoute>} />
        <Route path="/hotel/rooms" element={<ProtectedRoute><RoomDashboard /></ProtectedRoute>} />
        <Route path="/hotel/booking" element={<ProtectedRoute><BookingCalendar /></ProtectedRoute>} />
        <Route path="/hotel/checkout/:stayId" element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
        <Route path="/analytics" element={<ProtectedRoute><Analytics /></ProtectedRoute>} />
      </Routes>
      <Toaster 
        position="top-right"
        toastOptions={{
          style: {
            background: '#161b22',
            color: '#fff',
            border: '1px border-[#30363d]',
          },
        }}
      />
    </BrowserRouter>
  );
}

export default App;

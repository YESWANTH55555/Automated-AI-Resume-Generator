import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-bg flex flex-col items-center justify-center">
        <div className="relative w-16 h-16">
          {/* Inner ring */}
          <div className="absolute top-0 left-0 w-full h-full rounded-full border-4 border-indigo-500 border-t-transparent animate-spin"></div>
          {/* Outer glow ring */}
          <div className="absolute top-0 left-0 w-full h-full rounded-full border-4 border-teal-500 border-t-transparent animate-ping opacity-25"></div>
        </div>
        <p className="mt-4 text-indigo-400 font-medium tracking-wider animate-pulse">
          Authenticating...
        </p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;

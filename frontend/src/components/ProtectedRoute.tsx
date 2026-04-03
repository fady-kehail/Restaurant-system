import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { User } from '../types';
import { Spinner } from './Spinner';

interface ProtectedRouteProps {
  allowedRoles?: User['role'][];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRoles }) => {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="h-screen w-full flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    // Redirect based on role if they stumble onto forbidden paths
    const fallbackPath = user.role === 'ADMIN' ? '/admin' : user.role === 'WAITER' ? '/waiter' : '/kitchen';
    return <Navigate to={fallbackPath} replace />;
  }

  return <Outlet />;
};

import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <div className="container"><h2>Authenticating...</h2></div>;
  }

  if (!user) {
    const redirectPath = location.pathname.startsWith('/admin') ? '/admin/login' : '/login';
    return <Navigate to={redirectPath} state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const fallbackPath = user.role === 'doctor' ? '/doctor/portal' : (user.role === 'admin' ? '/admin' : '/dashboard');
    return <Navigate to={fallbackPath} replace />;
  }

  return children;
};

export default ProtectedRoute;

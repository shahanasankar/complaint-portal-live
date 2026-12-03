import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth, roleHome } from '../context/AuthContext';

const RoleRoute = ({ roles, children }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (!roles.includes(user.role)) return <Navigate to={roleHome(user.role)} replace />;
  return children;
};

export default RoleRoute;

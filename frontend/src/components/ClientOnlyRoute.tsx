import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface ClientOnlyRouteProps {
  children: React.ReactNode;
}

const ClientOnlyRoute: React.FC<ClientOnlyRouteProps> = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-300 border-t-chambers-800" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role === 'admin' || user.role === 'super_admin') {
    return <Navigate to="/admin" replace />;
  }

  if (user.lawyer) {
    if (user.lawyer.verification_status === 'rejected') {
      return <Navigate to="/verification-rejected" replace />;
    }
    if (user.lawyer.status === 'pending') {
      return <Navigate to="/pending-approval" replace />;
    }
    return <Navigate to="/lawyer/dashboard" replace />;
  }

  return <>{children}</>;
};

export default ClientOnlyRoute;

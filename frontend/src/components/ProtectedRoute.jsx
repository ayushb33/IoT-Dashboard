import { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { auth } = useContext(AuthContext);
  
  // Check both auth state and localStorage
  const token = localStorage.getItem('accessToken');
  
  if (!auth && !token) {
    console.log('🚫 Not authenticated, redirecting to login');
    return <Navigate to="/login" replace />;
  }
  
  return children;
}

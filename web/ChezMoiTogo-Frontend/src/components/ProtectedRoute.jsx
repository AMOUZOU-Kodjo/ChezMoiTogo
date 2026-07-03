import { Navigate } from 'react-router-dom'
import useAuth from '../hooks/useAuth'

const ProtectedRoute = ({ children, requireAdmin }) => {
  const { isAuthenticated, user } = useAuth()

  if (!isAuthenticated) return <Navigate to="/connexion" replace />
  if (requireAdmin && user?.role !== 'admin') return <Navigate to="/" replace />

  return children
}

export default ProtectedRoute

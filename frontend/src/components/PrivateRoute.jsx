import React from 'react'
import { Navigate } from 'react-router-dom'

export default function PrivateRoute({ isAuthenticated, children }) {
  if (!isAuthenticated) {
    // Redirect to login if not authenticated
    return <Navigate to="/login" replace />
  }

  return children
}
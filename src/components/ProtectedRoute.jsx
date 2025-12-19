import React from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

const ProtectedRoute = ({ children }) => {
    const { user, token } = useAuth()
    const location = useLocation()

    // If not authenticated, redirect to login
    if (!user || !token) {
        return <Navigate to="/login" state={{ from: location }} replace />
    }

    // If authenticated, render the protected content
    return children
}

export default ProtectedRoute


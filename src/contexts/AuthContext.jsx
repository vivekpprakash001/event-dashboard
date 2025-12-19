import React, { createContext, useState, useContext, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { checkUserStatus, logout as logoutAPI } from '../services/api'

const AuthContext = createContext(null)

export const useAuth = () => {
    const context = useContext(AuthContext)
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider')
    }
    return context
}

// Inner component that has access to navigation
const AuthProviderInner = ({ children }) => {
    // Initialize state from localStorage if available
    const [user, setUser] = useState(() => {
        try {
            const savedUser = localStorage.getItem('event_user')
            return savedUser ? JSON.parse(savedUser) : null
        } catch (error) {
            console.error('Error loading user from localStorage:', error)
            return null
        }
    })
    const [token, setToken] = useState(() => {
        try {
            return localStorage.getItem('event_token') || null
        } catch (error) {
            console.error('Error loading token from localStorage:', error)
            return null
        }
    })
    const [loading, setLoading] = useState(false)
    const idleTimerRef = useRef(null)
    const statusVerifiedRef = useRef(false)
    const navigate = useNavigate()
    const IDLE_TIMEOUT = 30 * 60 * 1000 // 30 minutes in milliseconds

    const login = async (userData, authToken) => {
        // Save to localStorage
        try {
            localStorage.setItem('event_user', JSON.stringify(userData))
            localStorage.setItem('event_token', authToken)
        } catch (error) {
            console.error('Error saving to localStorage:', error)
        }
        
        setUser(userData)
        setToken(authToken)
        // Mark status as verified since user just logged in
        statusVerifiedRef.current = true
        // Reset idle timer on login
        resetIdleTimer()
    }

    const updateUser = (updatedUserData) => {
        // Update user data in state and localStorage
        try {
            localStorage.setItem('event_user', JSON.stringify(updatedUserData))
        } catch (error) {
            console.error('Error saving updated user to localStorage:', error)
        }
        
        setUser(updatedUserData)
    }

    const logout = async () => {
        // Store current user and token before clearing
        const currentUser = user
        const currentToken = token
        
        // Clear localStorage
        try {
            localStorage.removeItem('event_user')
            localStorage.removeItem('event_token')
        } catch (error) {
            console.error('Error clearing localStorage:', error)
        }
        
        // Clear local state first (optimistic update)
        setUser(null)
        setToken(null)
        // Reset status verification flag
        statusVerifiedRef.current = false
        // Clear idle timer
        if (idleTimerRef.current) {
            clearTimeout(idleTimerRef.current)
            idleTimerRef.current = null
        }
        // Remove event listeners
        removeActivityListeners()

        // Call logout API to logout from backend
        if (currentToken && currentUser) {
            try {
                const username = currentUser.email || currentUser.username
                if (username) {
                    await logoutAPI(username, currentToken)
                }
            } catch (error) {
                // Log error but don't prevent logout
                // State is already cleared, so logout continues
                console.error('Error calling logout API:', error)
            }
        }
        
        // Navigate to login page
        navigate('/login', { replace: true })
    }

    const verifyStatus = async () => {
        if (!token || !user?.email) return false

        try {
            const username = user.email || user.username
            const statusData = await checkUserStatus(username, token)
            if (statusData.status === 'logged_in') {
                // Update user data from status response
                setUser(prevUser => {
                    const updatedUser = {
                    ...prevUser,
                    username: statusData.username,
                    email: statusData.email,
                    firstName: statusData.username || prevUser?.firstName
                    }
                    // Save updated user to localStorage
                    try {
                        localStorage.setItem('event_user', JSON.stringify(updatedUser))
                    } catch (error) {
                        console.error('Error saving user to localStorage:', error)
                    }
                    return updatedUser
                })
                return true
            } else {
                await logout()
                navigate('/login')
                return false
            }
        } catch (error) {
            console.error('Status verification failed:', error)
            // Check for invalid token error - logout will handle redirect
            if (error.isInvalidToken || error.message?.toLowerCase().includes('invalid token')) {
                await logout()
                return false
            }
            await logout()
            navigate('/login')
            return false
        }
    }

    const resetIdleTimer = () => {
        // Clear existing timer
        if (idleTimerRef.current) {
            clearTimeout(idleTimerRef.current)
        }

        // Set new timer
        idleTimerRef.current = setTimeout(() => {
            // Check status when idle timeout is reached
            if (token) {
                verifyStatus()
            }
        }, IDLE_TIMEOUT)
    }

    const handleUserActivity = () => {
        if (token) {
            resetIdleTimer()
        }
    }

    const addActivityListeners = () => {
        const events = ['mousemove', 'click', 'keypress', 'scroll', 'touchstart']
        events.forEach(event => {
            document.addEventListener(event, handleUserActivity, { passive: true })
        })
    }

    const removeActivityListeners = () => {
        const events = ['mousemove', 'click', 'keypress', 'scroll', 'touchstart']
        events.forEach(event => {
            document.removeEventListener(event, handleUserActivity)
        })
    }

    // Initialize and handle token/user changes
    useEffect(() => {
        if (token && user) {
            // Only verify status once if not already verified (e.g., page refresh with existing token)
            // Skip if status was already verified (user just logged in)
            if (!statusVerifiedRef.current) {
                verifyStatus().then(() => {
                    statusVerifiedRef.current = true
                })
            }
            // Add activity listeners
            addActivityListeners()
            // Start idle timer
            resetIdleTimer()
        } else {
            removeActivityListeners()
            if (idleTimerRef.current) {
                clearTimeout(idleTimerRef.current)
            }
            // Reset flags when token is cleared
            statusVerifiedRef.current = false
        }

        return () => {
            removeActivityListeners()
            if (idleTimerRef.current) {
                clearTimeout(idleTimerRef.current)
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [token, user])

    const value = {
        user,
        token,
        login,
        logout,
        loading,
        setLoading,
        verifyStatus,
        updateUser
    }

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    )
}

export const AuthProvider = ({ children }) => {
    return <AuthProviderInner>{children}</AuthProviderInner>
}


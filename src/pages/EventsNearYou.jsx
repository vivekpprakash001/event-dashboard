import React, { useState, useEffect } from 'react'
import EventList from '../components/EventList'
import { fetchEvents } from '../services/api'
import { useAuth } from '../contexts/AuthContext'

// Helper to get pincode from localStorage
const getStoredPincode = () => {
    try {
        return localStorage.getItem('event_pincode') || null
    } catch (error) {
        console.error('Error reading pincode from localStorage:', error)
        return null
    }
}

const EventsNearYou = () => {
    const [nearEvents, setNearEvents] = useState([])
    const [pincodeTrigger, setPincodeTrigger] = useState(0) // Trigger state for pincode changes
    const { token, user, logout } = useAuth()

    // Listen for pincode change events
    useEffect(() => {
        const handlePincodeChange = () => {
            setPincodeTrigger(prev => prev + 1) // Trigger reload
        }
        
        window.addEventListener('pincode-changed', handlePincodeChange)
        return () => {
            window.removeEventListener('pincode-changed', handlePincodeChange)
        }
    }, [])

    useEffect(() => {
        const loadEvents = async () => {
            if (token && user?.email) {
                // Pincode is optional: if present, it will be passed; otherwise backend will use its default behavior
                const pincode = getStoredPincode()
                try {
                    const username = user.email || user.username
                    const data = await fetchEvents(username, token, pincode)
                // Mock location filtering - assuming user is in Kerala
                const filtered = data.filter(event =>
                    event.location.includes('Kerala') ||
                    event.location.includes('Kochi') ||
                    event.location.includes('Thrissur') ||
                    event.location.includes('Chavakkad')
                )
                    setNearEvents(filtered)
                } catch (error) {
                    console.error('Failed to load events:', error)
                    if (error.isInvalidToken) {
                        logout()
                        return
                    }
                }
            }
        }
        loadEvents()
    }, [token, user, logout, pincodeTrigger]) // Add pincodeTrigger to dependencies

    return (
        <div style={{ padding: '20px' }}>
            <h1 style={{ marginBottom: '24px', fontSize: '24px', fontWeight: 'bold' }}>Events Near You</h1>
            <EventList events={nearEvents} />
        </div>
    )
}

export default EventsNearYou

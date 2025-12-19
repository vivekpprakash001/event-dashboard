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

const UpcomingEvents = () => {
    const [upcomingEvents, setUpcomingEvents] = useState([])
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
                const today = new Date()
                // Convert date strings to Date objects if needed, but existing logic used Date objects in objects.
                // Our seed.js saved dates as strings in JSONB probably, or maybe Date objects were stringified.
                // JSON.stringify(date) -> string.
                // So we need to parse dates!
                const eventsWithDates = data.map(e => ({
                    ...e,
                    date: new Date(e.date),
                    endDate: new Date(e.endDate)
                }))
                const filtered = eventsWithDates.filter(event => event.date >= today)
                    setUpcomingEvents(filtered)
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
            <h1 style={{ marginBottom: '24px', fontSize: '24px', fontWeight: 'bold' }}>Upcoming Events</h1>
            <EventList events={upcomingEvents} />
        </div>
    )
}

export default UpcomingEvents

import React, { useState, useEffect } from 'react'
import WelcomeBanner from '../components/WelcomeBanner'
import CategoryFilter from '../components/CategoryFilter'
import EventCard from '../components/EventCard'
import { fetchEvents, fetchEventTypes } from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import styles from './Home.module.css'

// Helper function to format date range
const formatDateRange = (startDate, endDate) => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    
    const start = new Date(startDate)
    const end = new Date(endDate)
    
    const startDay = start.getDate()
    const startMonth = months[start.getMonth()]
    const endDay = end.getDate()
    const endMonth = months[end.getMonth()]
    
    // Same date
    if (start.toDateString() === end.toDateString()) {
        return `${startDay} ${startMonth}`
    }
    
    // Same month
    if (start.getMonth() === end.getMonth() && start.getFullYear() === end.getFullYear()) {
        return `${startDay} - ${endDay} ${startMonth}`
    }
    
    // Different months
    return `${startDay} ${startMonth} - ${endDay} ${endMonth}`
}

// Helper to get pincode from localStorage
const getStoredPincode = () => {
    try {
        return localStorage.getItem('event_pincode') || null
    } catch (error) {
        console.error('Error reading pincode from localStorage:', error)
        return null
    }
}

const Home = () => {
    const [activeCategory, setActiveCategory] = useState('all')
    const [events, setEvents] = useState([])
    const [loading, setLoading] = useState(false)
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
                
                setLoading(true)
                try {
                    const username = user.email || user.username
                    
                    // Fetch event types first to create ID to category mapping
                    const eventTypesData = await fetchEventTypes(username, token)
                    const eventTypes = eventTypesData.event_types || []
                    
                    // Create mapping: event_type ID -> lowercase category name
                    const eventTypeMap = {}
                    eventTypes.forEach(type => {
                        eventTypeMap[type.id] = type.event_type.toLowerCase()
                    })
                    
                    // Fetch events (optionally filtered by pincode)
                    const eventsData = await fetchEvents(username, token, pincode)
                    
                    // Extract events array from nested response structure
                    const eventsArray = Array.isArray(eventsData) 
                        ? eventsData 
                        : (eventsData.events || [])
                    
                    // Transform backend field names to frontend format
                    const transformedEvents = eventsArray.map(event => {
                        // Combine date and time into ISO format
                        const startDateTime = event.start_date && event.start_time
                            ? new Date(`${event.start_date}T${event.start_time}`)
                            : (event.start_date ? new Date(event.start_date) : null)
                        
                        const endDateTime = event.end_date && event.end_time
                            ? new Date(`${event.end_date}T${event.end_time}`)
                            : (event.end_date ? new Date(event.end_date) : null)
                        
                        // Format dateString
                        const dateString = (startDateTime && endDateTime)
                            ? formatDateRange(startDateTime, endDateTime)
                            : (startDateTime ? startDateTime.toLocaleDateString() : '')
                        
                        // Map event_type ID to category name
                        const category = eventTypeMap[event.event_type] || ''
                        
                        return {
                            id: event.id,
                            title: event.title || event.name || '',
                            image: event.thumb_img || '',
                            location: event.venue_name || event.place || '',
                            category: category,
                            date: startDateTime ? startDateTime.toISOString() : null,
                            endDate: endDateTime ? endDateTime.toISOString() : null,
                            dateString: dateString,
                            source: event.is_eventify_event ? 'official' : 'community',
                            // Include additional fields that might be needed
                            description: event.description || '',
                            address: event.place || event.district || '',
                            ...event // Include all other fields for backward compatibility
                        }
                    })
                    
                    setEvents(transformedEvents)
                } catch (error) {
                    console.error('Failed to load events:', error)
                    // Check for invalid token error and redirect to login
                    if (error.isInvalidToken) {
                        logout()
                        return
                    }
                    setEvents([]) // Set to empty array on error
                } finally {
                    setLoading(false)
                }
            }
        }
        loadEvents()
    }, [token, user, logout, pincodeTrigger]) // Add pincodeTrigger to dependencies

    // Ensure filteredEvents is always an array
    const filteredEvents = Array.isArray(events)
        ? (activeCategory === 'all'
            ? events
            : events.filter(event => event.category === activeCategory))
        : []

    return (
        <div className={styles.container}>
            <WelcomeBanner />
            <CategoryFilter
                activeCategory={activeCategory}
                setActiveCategory={setActiveCategory}
            />
            <div className={styles.grid}>
                {loading ? (
                    <div>Loading events...</div>
                ) : filteredEvents.length > 0 ? (
                    filteredEvents.map(event => (
                        <EventCard key={event.id} event={event} />
                    ))
                ) : (
                    <div>No events found.</div>
                )}
            </div>
        </div>
    )
}

export default Home

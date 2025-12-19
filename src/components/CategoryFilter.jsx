import React, { useState, useEffect } from 'react'
import styles from './CategoryFilter.module.css'
import { fetchEventTypes } from '../services/api'
import { useAuth } from '../contexts/AuthContext'

const CategoryFilter = ({ activeCategory, setActiveCategory }) => {
    const [eventTypes, setEventTypes] = useState([])
    const [loading, setLoading] = useState(false)
    const { token, user, logout } = useAuth()

    useEffect(() => {
        const loadEventTypes = async () => {
            if (token && user?.email) {
                setLoading(true)
                try {
                    const username = user.email || user.username
                    const data = await fetchEventTypes(username, token)
                    // Extract event_types array from API response
                    const types = data.event_types || []
                    
                    // Transform API response to component structure
                    const transformedTypes = types.map(type => ({
                        id: type.id,
                        label: type.event_type,
                        iconUrl: type.event_type_icon,
                        categoryId: type.event_type.toLowerCase()
                    }))
                    
                    // Prepend "All Events" option
                    const allEventsOption = {
                        id: 'all',
                        label: 'All Events',
                        iconUrl: null, // No icon for "All Events"
                        categoryId: 'all'
                    }
                    
                    setEventTypes([allEventsOption, ...transformedTypes])
                } catch (error) {
                    console.error('Failed to fetch event types:', error)
                    // Check for invalid token error and redirect to login
                    if (error.isInvalidToken) {
                        logout()
                        return
                    }
                    // Fallback to empty array or show error
                    setEventTypes([{
                        id: 'all',
                        label: 'All Events',
                        iconUrl: null,
                        categoryId: 'all'
                    }])
                } finally {
                    setLoading(false)
                }
            }
        }
        
        loadEventTypes()
    }, [token, user, logout])

    return (
        <div className={styles.wrapper}>
            <div className={styles.header}>
                <h2 className={styles.title}>Events Around You</h2>
                <button className={styles.viewAll}>View All</button>
            </div>

            <div className={styles.container}>
                {loading ? (
                    <div>Loading categories...</div>
                ) : (
                    eventTypes.map(cat => (
                    <button
                        key={cat.id}
                            className={`${styles.pill} ${activeCategory === cat.categoryId ? styles.active : ''}`}
                            onClick={() => setActiveCategory(cat.categoryId)}
                    >
                            {cat.iconUrl ? (
                                <img 
                                    src={cat.iconUrl} 
                                    alt={cat.label}
                                    className={styles.icon}
                                    onError={(e) => {
                                        // Hide broken images
                                        e.target.style.display = 'none'
                                    }}
                                />
                            ) : (
                                <i className={`lni lni-grid-alt ${styles.icon}`}></i>
                            )}
                        {cat.label}
                    </button>
                    ))
                )}
            </div>
        </div>
    )
}

export default CategoryFilter

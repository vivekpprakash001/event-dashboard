import React, { useState, useRef, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { fetchEvents, fetchEventTypes } from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import styles from './Header.module.css'
import LocationModal from './LocationModal'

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

// Pincode to location name mapping (same as LocationModal)
const pincodeToLocationMap = {
    "682001": "Kochi, Kerala",
    "560001": "Bangalore, Karnataka",
    "400001": "Mumbai, Maharashtra",
    "680001": "Thrissur, Kerala",
    "673001": "Kozhikode, Kerala",
    "600001": "Chennai, Tamil Nadu",
    "110001": "Delhi, NCR",
    "500001": "Hyderabad, Telangana"
}

// Helper functions for pincode storage
const getStoredPincode = () => {
    try {
        return localStorage.getItem('event_pincode') || null
    } catch (error) {
        console.error('Error reading pincode from localStorage:', error)
        return null
    }
}

const setStoredPincode = (pincode) => {
    try {
        if (pincode) {
            localStorage.setItem('event_pincode', pincode)
        } else {
            localStorage.removeItem('event_pincode')
        }
        // Dispatch custom event to notify components of pincode change
        window.dispatchEvent(new CustomEvent('pincode-changed', { detail: { pincode } }))
    } catch (error) {
        console.error('Error saving pincode to localStorage:', error)
    }
}

const getLocationFromPincode = (pincode) => {
    return pincodeToLocationMap[pincode] || `Pincode: ${pincode}` || 'Select Location'
}

const Header = ({ onMenuToggle, isMobileMenuOpen }) => {
    const [isDropdownOpen, setIsDropdownOpen] = useState(false)
    const [isNotificationsOpen, setIsNotificationsOpen] = useState(false)
    const [isLocationModalOpen, setIsLocationModalOpen] = useState(false)
    const [pincode, setPincode] = useState(() => {
        // Initialize from stored pincode, or from user data, or default
        const stored = getStoredPincode()
        return stored || null
    })
    const [searchQuery, setSearchQuery] = useState('')
    const [searchResults, setSearchResults] = useState({ events: [], pages: [] })
    const [showSearchResults, setShowSearchResults] = useState(false)
    const [allEvents, setAllEvents] = useState([])
    const { token, user, logout } = useAuth()

    // Initialize pincode from user data if not set
    useEffect(() => {
        if (user && !pincode) {
            // Try different possible field names for pincode
            const userPincode = user.pincode || user.pincode_number || user.user_pincode
            if (userPincode) {
                setPincode(userPincode)
                setStoredPincode(userPincode)
            }
        }
    }, [user, pincode])

    useEffect(() => {
        const loadEvents = async () => {
            if (token && user?.email) {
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
                    
                    // Use current pincode from state (or get from localStorage as fallback)
                    const currentPincode = pincode || getStoredPincode()
                    // Fetch events (optionally filtered by pincode)
                    const eventsData = await fetchEvents(username, token, currentPincode)
                    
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
                    
                    setAllEvents(transformedEvents)
                } catch (error) {
                    console.error('Failed to load events:', error)
                    if (error.isInvalidToken) {
                        logout()
                    }
                    setAllEvents([]) // Set to empty array on error
                }
            }
        }
        loadEvents()
    }, [token, user, pincode, logout]) // pincode is already a dependency, so changes will trigger reload;

    const dropdownRef = useRef(null)
    const notificationsRef = useRef(null)
    const searchRef = useRef(null)
    const navigate = useNavigate()

    // Searchable pages and features
    const searchablePages = [
        { name: 'Home', path: '/', keywords: 'dashboard events home main' },
        { name: 'Calendar', path: '/calendar', keywords: 'calendar schedule dates timeline' },
        // My Profile, My Bookings, My Favorites, Contribute Event, and Settings are disabled from search
    ]

    const [notifications, setNotifications] = useState([
        {
            id: 1,
            type: 'booking',
            title: 'Booking Confirmed',
            message: 'Your ticket for Sid Sriram Live is confirmed',
            time: '2 hours ago',
            read: false,
            link: '/my-bookings'
        },
        {
            id: 2,
            type: 'event',
            title: 'New Event Near You',
            message: 'Jazz Night at Blue Note Club',
            time: '5 hours ago',
            read: false,
            link: '/event/1'
        },
        {
            id: 3,
            type: 'reminder',
            title: 'Event Tomorrow',
            message: 'Tech Conference 2024 starts tomorrow',
            time: '1 day ago',
            read: true,
            link: '/calendar'
        }
    ])

    const unreadCount = notifications.filter(n => !n.read).length

    const markAllAsRead = () => {
        setNotifications(notifications.map(n => ({ ...n, read: true })))
    }

    const handleNotificationClick = (link) => {
        if (link) {
            navigate(link)
            setIsNotificationsOpen(false)
        }
    }

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsDropdownOpen(false)
            }
            if (notificationsRef.current && !notificationsRef.current.contains(event.target)) {
                setIsNotificationsOpen(false)
            }
            if (searchRef.current && !searchRef.current.contains(event.target)) {
                setShowSearchResults(false)
            }
        }

        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    // Handle search with both events and pages
    useEffect(() => {
        if (searchQuery.trim().length > 0) {
            const query = searchQuery.toLowerCase()

            // Search events - safely check properties
            const eventResults = allEvents.filter(event => {
                if (!event) return false
                const title = (event.title || '').toLowerCase()
                const location = (event.location || '').toLowerCase()
                const category = (event.category || '').toLowerCase()
                const description = (event.description || '').toLowerCase()
                
                return title.includes(query) ||
                    location.includes(query) ||
                    category.includes(query) ||
                    description.includes(query)
            })

            // Search pages
            const pageResults = searchablePages.filter(page =>
                page.name.toLowerCase().includes(query) ||
                page.keywords.toLowerCase().includes(query)
            )

            setSearchResults({ events: eventResults, pages: pageResults })
            setShowSearchResults(true)
        } else {
            setSearchResults({ events: [], pages: [] })
            setShowSearchResults(false)
        }
    }, [searchQuery, allEvents])

    const handleSearchSubmit = (e) => {
        e.preventDefault()
        if (searchQuery.trim()) {
            navigate(`/?search=${encodeURIComponent(searchQuery)}`)
            setShowSearchResults(false)
        }
    }

    const handleEventClick = (eventId) => {
        navigate(`/event/${eventId}`)
        setSearchQuery('')
        setShowSearchResults(false)
    }

    const handlePageClick = (path) => {
        navigate(path)
        setSearchQuery('')
        setShowSearchResults(false)
    }

    const getNotificationIcon = (type) => {
        switch (type) {
            case 'booking': return 'lni-ticket'
            case 'event': return 'lni-calendar'
            case 'reminder': return 'lni-alarm-clock'
            default: return 'lni-bell'
        }
    }

    const totalResults = searchResults.events.length + searchResults.pages.length

    return (
        <header className={styles.header}>
            <button 
                className={styles.menuButton}
                onClick={onMenuToggle}
                aria-label="Toggle menu"
            >
                <i className={`lni ${isMobileMenuOpen ? 'lni-close' : 'lni-menu'}`}></i>
            </button>
            <div className={styles.leftSection}>
                <div className={styles.locationWrapper} onClick={() => setIsLocationModalOpen(true)}>
                    <div className={styles.locationIcon}>
                        <i className="lni lni-map-marker"></i>
                    </div>
                    <div className={styles.locationInfo}>
                        <span className={styles.locationLabel}>Location</span>
                        <span className={styles.locationValue}>
                            {pincode ? getLocationFromPincode(pincode) : 'Select Location'} <i className="lni lni-chevron-down"></i>
                        </span>
                    </div>
                </div>
            </div>

            <div className={styles.centerSection}>
                <div className={styles.searchWrapper} ref={searchRef}>
                    <form onSubmit={handleSearchSubmit}>
                        <i className={`lni lni-search-alt ${styles.searchIcon}`}></i>
                        <input
                            type="text"
                            placeholder="Search events, pages, features..."
                            className={styles.searchInput}
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onFocus={() => searchQuery && setShowSearchResults(true)}
                        />
                    </form>

                    {showSearchResults && (
                        <div className={styles.searchResults}>
                            {totalResults > 0 ? (
                                <>
                                    {searchResults.pages.length > 0 && (
                                        <div className={styles.searchSection}>
                                            <div className={styles.searchSectionHeader}>
                                                <i className="lni lni-layers"></i>
                                                Pages & Features
                                            </div>
                                            {searchResults.pages.map((page, index) => (
                                                <div
                                                    key={index}
                                                    className={styles.searchPageItem}
                                                    onClick={() => handlePageClick(page.path)}
                                                >
                                                    <i className="lni lni-angle-double-right"></i>
                                                    <span>{page.name}</span>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {searchResults.events.length > 0 && (
                                        <div className={styles.searchSection}>
                                            <div className={styles.searchSectionHeader}>
                                                <i className="lni lni-ticket"></i>
                                                Events ({searchResults.events.length})
                                            </div>
                                            {searchResults.events.map(event => (
                                                <div
                                                    key={event.id}
                                                    className={styles.searchResultItem}
                                                    onClick={() => handleEventClick(event.id)}
                                                >
                                                    <img src={event.image || ''} alt={event.title || 'Event'} />
                                                    <div className={styles.searchResultContent}>
                                                        <h4>{event.title || 'Untitled Event'}</h4>
                                                        <div className={styles.searchResultMeta}>
                                                            {event.dateString && (
                                                                <span><i className="lni lni-calendar"></i> {event.dateString}</span>
                                                            )}
                                                            {event.location && (
                                                                <span><i className="lni lni-map-marker"></i> {event.location}</span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </>
                            ) : (
                                <div className={styles.noSearchResults}>
                                    <i className="lni lni-search-alt"></i>
                                    <p>No results found for "{searchQuery}"</p>
                                    <span>Try searching for events, pages, or features</span>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            <div className={styles.rightSection}>
                <div className={styles.actions}>
                    {/* Notification icon disabled */}
                    {/* <div className={styles.notificationsWrapper} ref={notificationsRef}>
                        <button
                            className={styles.iconBtn}
                            onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                        >
                            <i className="lni lni-alarm"></i>
                            {unreadCount > 0 && (
                                <span className={styles.notificationBadge}>{unreadCount}</span>
                            )}
                        </button>

                        {isNotificationsOpen && (
                            <div className={styles.notificationsDropdown}>
                                <div className={styles.notificationsHeader}>
                                    <h3>Notifications</h3>
                                    <button className={styles.markAllRead} onClick={markAllAsRead}>Mark all as read</button>
                                </div>
                                <div className={styles.notificationsList}>
                                    {notifications.map(notification => (
                                        <div
                                            key={notification.id}
                                            className={`${styles.notificationItem} ${!notification.read ? styles.unread : ''}`}
                                            onClick={() => handleNotificationClick(notification.link)}
                                        >
                                            <div className={styles.notificationIcon}>
                                                <i className={`lni ${getNotificationIcon(notification.type)}`}></i>
                                            </div>
                                            <div className={styles.notificationContent}>
                                                <h4>{notification.title}</h4>
                                                <p>{notification.message}</p>
                                                <span className={styles.notificationTime}>{notification.time}</span>
                                            </div>
                                            {!notification.read && <div className={styles.unreadDot}></div>}
                                        </div>
                                    ))}
                                </div>
                                <Link
                                    to="/notifications"
                                    className={styles.viewAll}
                                    onClick={() => setIsNotificationsOpen(false)}
                                >
                                    View All Notifications
                                </Link>
                            </div>
                        )}
                    </div> */}

                    <div className={styles.profileWrapper} ref={dropdownRef}>
                        <div
                            className={styles.profile}
                            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                        >
                            <img
                                src={user?.profile_photo || user?.profile_photo_url || user?.avatar || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"}
                                alt="Profile"
                                className={styles.avatar}
                            />
                            <div className={styles.profileInfo}>
                                <span className={styles.profileName}>
                                    {(() => {
                                        // Prioritize first_name/last_name from backend API
                                        const firstName = user?.first_name || user?.firstname || user?.firstName
                                        const lastName = user?.last_name || user?.lastname || user?.lastName
                                        
                                        if (firstName && lastName) {
                                            return `${firstName} ${lastName}`
                                        }
                                        
                                        // Fallback to username or email
                                        return user?.username || user?.email || 'User'
                                    })()}
                                </span>
                            </div>
                            <i className={`lni lni-chevron-down ${styles.chevron} ${isDropdownOpen ? styles.chevronOpen : ''}`}></i>
                        </div>

                        {isDropdownOpen && (
                            <div className={styles.dropdown}>
                                <Link to="/profile" className={styles.dropdownItem} onClick={() => setIsDropdownOpen(false)}>
                                    <i className="lni lni-user"></i>
                                    <span>My Profile</span>
                                </Link>
                                {/* My Bookings, My Favorites, and Settings disabled */}
                                {/* <Link to="/my-bookings" className={styles.dropdownItem} onClick={() => setIsDropdownOpen(false)}>
                                    <i className="lni lni-ticket"></i>
                                    <span>My Bookings</span>
                                </Link>
                                <Link to="/my-favorites" className={styles.dropdownItem} onClick={() => setIsDropdownOpen(false)}>
                                    <i className="lni lni-heart"></i>
                                    <span>My Favorites</span>
                                </Link>
                                <Link to="/settings" className={styles.dropdownItem} onClick={() => setIsDropdownOpen(false)}>
                                    <i className="lni lni-cog"></i>
                                    <span>Settings</span>
                                </Link> */}
                                <div className={styles.dropdownDivider}></div>
                                <div 
                                    className={`${styles.dropdownItem} ${styles.logoutItem}`} 
                                    onClick={() => {
                                        setIsDropdownOpen(false)
                                        logout()
                                    }}
                                    style={{ cursor: 'pointer' }}
                                >
                                    <i className="lni lni-exit"></i>
                                    <span>Logout</span>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <LocationModal
                isOpen={isLocationModalOpen}
                onClose={() => setIsLocationModalOpen(false)}
                onSelectLocation={(selectedPincode, locationName) => {
                    setPincode(selectedPincode)
                    setStoredPincode(selectedPincode)
                }}
            />
        </header>
    )
}

export default Header

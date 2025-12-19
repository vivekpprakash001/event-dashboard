import React, { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import styles from './EventDetails.module.css'
import EventCard from '../components/EventCard'
import { fetchEventById, fetchEvents, fetchEventTypes } from '../services/api'
import { useAuth } from '../contexts/AuthContext'

const EventDetails = () => {
    const { id } = useParams()
    const [ticketCounts, setTicketCounts] = useState({ general: 1, vip: 0 })
    const [showFullDescription, setShowFullDescription] = useState(false)
    const [isFavorite, setIsFavorite] = useState(false)
    const [event, setEvent] = useState(null)
    const [allEvents, setAllEvents] = useState([])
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

    // Load all events for similar events section
    useEffect(() => {
        const loadAllEvents = async () => {
            if (token && user?.email) {
                try {
                    const username = user.email || user.username
                    // Pincode is optional: if present, it will be passed; otherwise backend will use its default behavior
                    const pincode = getStoredPincode()
                    const eventsData = await fetchEvents(username, token, pincode)
                    const eventsArray = Array.isArray(eventsData) ? eventsData : (eventsData.events || [])
                    
                    // Transform events to match frontend format (similar to Home.jsx)
                    const transformedEvents = eventsArray.map(event => {
                        const startDateTime = event.start_date && event.start_time
                            ? new Date(`${event.start_date}T${event.start_time}`)
                            : (event.start_date ? new Date(event.start_date) : null)
                        
                        const endDateTime = event.end_date && event.end_time
                            ? new Date(`${event.end_date}T${event.end_time}`)
                            : (event.end_date ? new Date(event.end_date) : null)
                        
                        const formatDateRange = (start, end) => {
                            const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
                            if (!start) return ''
                            
                            const startDate = new Date(start)
                            const startDay = startDate.getDate()
                            const startMonth = months[startDate.getMonth()]
                            
                            if (!end || startDate.toDateString() === new Date(end).toDateString()) {
                                return `${startDay} ${startMonth}`
                            }
                            
                            const endDate = new Date(end)
                            const endDay = endDate.getDate()
                            const endMonth = months[endDate.getMonth()]
                            
                            if (startDate.getMonth() === endDate.getMonth() && startDate.getFullYear() === endDate.getFullYear()) {
                                return `${startDay} - ${endDay} ${startMonth}`
                            }
                            
                            return `${startDay} ${startMonth} - ${endDay} ${endMonth}`
                        }
                        
                        const dateString = (startDateTime && endDateTime)
                            ? formatDateRange(startDateTime, endDateTime)
                            : (startDateTime ? startDateTime.toLocaleDateString() : '')
                        
                        return {
                            id: event.id,
                            title: event.title || event.name || '',
                            image: event.thumb_img || '',
                            location: event.venue_name || event.place || '',
                            category: event.event_type || '',
                            date: startDateTime ? startDateTime.toISOString() : null,
                            endDate: endDateTime ? endDateTime.toISOString() : null,
                            dateString: dateString,
                            source: event.is_eventify_event ? 'official' : 'community',
                            description: event.description || '',
                            address: event.place || event.district || '',
                            ...event
                        }
                    })
                    
                    setAllEvents(transformedEvents)
                } catch (error) {
                    console.error('Failed to load all events:', error)
                    if (error.isInvalidToken) {
                        logout()
                        return
                    }
                }
            }
        }
        loadAllEvents()
    }, [token, user, logout, pincodeTrigger]) // Add pincodeTrigger to dependencies

    useEffect(() => {
        const loadData = async () => {
            if (token && user?.email && id) {
                try {
                    const username = user.email || user.username
                    
                    // Fetch event types to map event_type ID to category name
                    const eventTypesData = await fetchEventTypes(username, token)
                    const eventTypes = eventTypesData.event_types || []
                    const eventTypeMap = {}
                    eventTypes.forEach(type => {
                        eventTypeMap[type.id] = type.event_type.toLowerCase()
                    })
                    
                    const responseData = await fetchEventById(id, username, token);
                    
                    // fetchEventById returns a single event object, not an array
                    const eventData = responseData;
                    
                    // Map backend fields to frontend format
                    const startDateTime = eventData.start_date && eventData.start_time
                        ? new Date(`${eventData.start_date}T${eventData.start_time}`)
                        : (eventData.start_date ? new Date(eventData.start_date) : null)
                    
                    const endDateTime = eventData.end_date && eventData.end_time
                        ? new Date(`${eventData.end_date}T${eventData.end_time}`)
                        : (eventData.end_date ? new Date(eventData.end_date) : null)
                    
                    // Format dateString helper
                    const formatDateRange = (start, end) => {
                        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
                        if (!start) return ''
                        
                        const startDate = new Date(start)
                        const startDay = startDate.getDate()
                        const startMonth = months[startDate.getMonth()]
                        
                        if (!end || startDate.toDateString() === new Date(end).toDateString()) {
                            return `${startDay} ${startMonth}`
                        }
                        
                        const endDate = new Date(end)
                        const endDay = endDate.getDate()
                        const endMonth = months[endDate.getMonth()]
                        
                        if (startDate.getMonth() === endDate.getMonth() && startDate.getFullYear() === endDate.getFullYear()) {
                            return `${startDay} - ${endDay} ${startMonth}`
                        }
                        
                        return `${startDay} ${startMonth} - ${endDay} ${endMonth}`
                    }
                    
                    // Find primary image
                    const primaryImage = eventData.images?.find(img => img.is_primary)?.image || eventData.images?.[0]?.image || ''
                    
                    // Map event_type ID to category name
                    const category = eventTypeMap[eventData.event_type] || eventData.event_type || ''
                    
                    // Generate map embed URL from latitude/longitude
                    const mapEmbedUrl = eventData.latitude && eventData.longitude
                        ? `https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3000!2d${eventData.longitude}!3d${eventData.latitude}!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zM${Math.floor(parseFloat(eventData.latitude))}%2C${Math.floor(parseFloat(eventData.longitude))}!5e0!3m2!1sen!2sin!4v1!5m2!1sen!2sin`
                        : ''
                    
                    // Transform event data
                    const transformedEvent = {
                        id: eventData.id,
                        title: eventData.title || eventData.name || '',
                        name: eventData.name || eventData.title || '',
                        description: eventData.description || '',
                        image: primaryImage,
                        location: eventData.venue_name || eventData.place || '',
                        address: eventData.place || eventData.district || '',
                        date: startDateTime ? startDateTime.toISOString() : null,
                        endDate: endDateTime ? endDateTime.toISOString() : null,
                        dateString: formatDateRange(startDateTime, endDateTime),
                        start_time: eventData.start_time || '',
                        end_time: eventData.end_time || '',
                        category: category,
                        event_type: eventData.event_type,
                        is_bookable: eventData.is_bookable || false,
                        is_eventify_event: eventData.is_eventify_event || false,
                        isCommunityEvent: !eventData.is_bookable,
                        source: eventData.is_eventify_event ? 'official' : 'community',
                        venue_name: eventData.venue_name || '',
                        place: eventData.place || '',
                        district: eventData.district || '',
                        state: eventData.state || '',
                        pincode: eventData.pincode || '',
                        latitude: eventData.latitude || '',
                        longitude: eventData.longitude || '',
                        important_information: eventData.important_information || '',
                        outside_event_url: eventData.outside_event_url || '',
                        event_status: eventData.event_status || '',
                        cancelled_reason: eventData.cancelled_reason || '',
                        mapUrl: eventData.latitude && eventData.longitude
                            ? `https://www.google.com/maps?q=${eventData.latitude},${eventData.longitude}`
                            : '',
                        embedUrl: mapEmbedUrl,
                        // Include all original data for backward compatibility
                        ...eventData
                    }
                    
                    setEvent(transformedEvent);
                } catch (error) {
                    console.error('Failed to load event:', error)
                    if (error.isInvalidToken) {
                        logout()
                        return
                    }
                }
            }
        }
        loadData();
    }, [id, token, user, logout]);

    // ... existing logic ...

    if (!event) {
        return (
            <div className={styles.container} style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
                <h2>Event not found (or loading...)</h2>
            </div>
        );
    }

    const similarEvents = allEvents
        .filter(e => e.id !== event.id)
        .slice(0, 2)
        .map(e => ({
            ...e,
            date: e.dateString
        }))

    const handleTicketChange = (type, delta) => {
        setTicketCounts(prev => ({
            ...prev,
            [type]: Math.max(0, prev[type] + delta)
        }))
    }

    const handleShare = async () => {
        if (navigator.share) {
            try {
                await navigator.share({
                    title: event.title,
                    text: 'Check out this event on Eventify!',
                    url: window.location.href,
                })
            } catch (error) {
                console.log('Error sharing:', error)
            }
        } else {
            navigator.clipboard.writeText(window.location.href)
            alert('Link copied to clipboard!')
        }
    }

    const handleFavorite = () => {
        setIsFavorite(!isFavorite)
    }

    const totalPrice = (ticketCounts.general * 999) + (ticketCounts.vip * 2499)
    const totalTickets = ticketCounts.general + ticketCounts.vip

    return (
        <div className={styles.container}>
            <div className={styles.hero}>
                <img
                    src={event.image}
                    alt={event.title}
                    className={styles.heroImage}
                />
                <div className={styles.heroOverlay}>
                    <button className={styles.iconBtn} onClick={handleShare}>
                        <i className="lni lni-share"></i>
                    </button>
                    <button
                        className={`${styles.iconBtn} ${isFavorite ? styles.active : ''}`}
                        onClick={handleFavorite}
                    >
                        <i className={`lni ${isFavorite ? 'lni-heart-fill' : 'lni-heart'}`}></i>
                    </button>
                </div>
            </div>

            <div className={styles.mainInfo}>
                <div className={styles.titleSection}>
                    <div>
                        <div className={styles.categoryBadge}>{event.category}</div>
                        <h1 className={styles.title}>{event.title}</h1>
                        <div className={styles.meta}>
                            <span>
                                <i className="lni lni-calendar"></i> {event.dateString}
                            </span>
                            {event.start_time && (
                                <span>
                                    <i className="lni lni-alarm-clock"></i> {new Date(`2000-01-01T${event.start_time}`).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}
                                </span>
                            )}
                            <span>
                                <i className="lni lni-map-marker"></i> {event.location}
                            </span>
                        </div>
                    </div>
                </div>

                <div className={styles.grid}>
                    <div className={styles.leftCol}>
                        <section className={styles.section}>
                            <h2>About the Event</h2>
                            <p className={styles.description}>
                                {event.description || "Join us for an amazing experience at this event. It promises to be a memorable gathering with great vibes and wonderful people."}
                                {showFullDescription && (
                                    <>
                                        <br /><br />
                                        More details about the event schedule, performers, and special attractions will be announced soon. Stay tuned for updates!
                                    </>
                                )}
                            </p>
                            <button
                                className={styles.readMore}
                                onClick={() => setShowFullDescription(!showFullDescription)}
                            >
                                {showFullDescription ? 'Show Less' : 'Read More'}
                            </button>
                        </section>

                        <section className={styles.section}>
                            <h2>Event Highlights</h2>
                            <div className={styles.highlights}>
                                <div className={styles.highlightCard}>
                                    <i className="lni lni-music"></i>
                                    <div>
                                        <h4>Live Performance</h4>
                                        <p>Enjoy live entertainment</p>
                                    </div>
                                </div>
                                <div className={styles.highlightCard}>
                                    <i className="lni lni-users"></i>
                                    <div>
                                        <h4>Community</h4>
                                        <p>Connect with others</p>
                                    </div>
                                </div>
                            </div>
                        </section>

                        <section className={styles.section}>
                            <h2>Venue Location</h2>
                            <div className={styles.mapContainer}>
                                {event.embedUrl ? (
                                    <iframe
                                        src={event.embedUrl}
                                        width="100%"
                                        height="300"
                                        style={{ border: 0, borderRadius: '12px' }}
                                        allowFullScreen=""
                                        loading="lazy"
                                        referrerPolicy="no-referrer-when-downgrade"
                                    ></iframe>
                                ) : (
                                    <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                                        Map not available
                                    </div>
                                )}
                            </div>
                            <div className={styles.venueInfo}>
                                <div>
                                    <h4>{event.venue_name || event.location}</h4>
                                    <p>{event.place || event.district || event.address}</p>
                                </div>
                                {event.mapUrl && (
                                    <a
                                        href={event.mapUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className={styles.directionsBtn}
                                    >
                                        <i className="lni lni-map"></i>
                                        Get Directions
                                    </a>
                                )}
                            </div>
                        </section>

                        <section className={styles.section}>
                            <h2>Important Information</h2>
                            <ul className={styles.infoList}>
                                {event.important_information && (
                                    <li><i className="lni lni-information"></i> {event.important_information}</li>
                                )}
                                {event.start_time && (
                                    <li><i className="lni lni-checkmark-circle"></i> Starts at {new Date(`2000-01-01T${event.start_time}`).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}</li>
                                )}
                                {!event.isCommunityEvent && event.is_bookable && <li><i className="lni lni-ticket"></i> E-tickets mandatory</li>}
                            </ul>
                        </section>
                    </div>

                    <div className={styles.rightCol}>
                        <div className={styles.stickySection}>
                            {!event.isCommunityEvent ? (
                                <section className={styles.ticketCard}>
                                    <h2>Select Tickets</h2>
                                    <div className={styles.ticketSelector}>
                                        <div className={styles.ticketType}>
                                            <div>
                                                <h3>General Admission</h3>
                                                <p>Main concert area</p>
                                            </div>
                                            <div className={styles.ticketPrice}>
                                                <span>₹ 999</span>
                                                <div className={styles.quantityControl}>
                                                    <button onClick={() => handleTicketChange('general', -1)}>-</button>
                                                    <span>{ticketCounts.general}</span>
                                                    <button onClick={() => handleTicketChange('general', 1)}>+</button>
                                                </div>
                                            </div>
                                        </div>
                                        <div className={styles.ticketType}>
                                            <div>
                                                <h3>VIP Access</h3>
                                                <p>Front row + Meet & Greet</p>
                                            </div>
                                            <div className={styles.ticketPrice}>
                                                <span>₹ 2,499</span>
                                                <div className={styles.quantityControl}>
                                                    <button onClick={() => handleTicketChange('vip', -1)}>-</button>
                                                    <span>{ticketCounts.vip}</span>
                                                    <button onClick={() => handleTicketChange('vip', 1)}>+</button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {totalTickets > 0 && (
                                        <div className={styles.priceBreakdown}>
                                            <div className={styles.priceRow}>
                                                <span>{totalTickets} ticket{totalTickets > 1 ? 's' : ''}</span>
                                                <span>₹ {totalPrice.toLocaleString()}</span>
                                            </div>
                                            <div className={styles.priceRow}>
                                                <span>Booking Fee</span>
                                                <span>₹ {Math.round(totalPrice * 0.05).toLocaleString()}</span>
                                            </div>
                                            <div className={`${styles.priceRow} ${styles.totalRow}`}>
                                                <strong>Total</strong>
                                                <strong>₹ {Math.round(totalPrice * 1.05).toLocaleString()}</strong>
                                            </div>
                                            <button className={styles.bookBtn}>Proceed to Book</button>
                                        </div>
                                    )}
                                </section>
                            ) : (
                                <section className={styles.ticketCard}>
                                    <h2>Community Event</h2>
                                    <p style={{ color: 'var(--text-secondary)', marginBottom: '16px' }}>
                                        This event is free and open to the public. No tickets or registration required.
                                    </p>
                                    <div className={styles.infoList}>
                                        <li style={{ marginBottom: '8px' }}><i className="lni lni-users" style={{ color: 'var(--primary)', marginRight: '8px' }}></i> Open Entry</li>
                                        <li><i className="lni lni-smile" style={{ color: 'var(--primary)', marginRight: '8px' }}></i> Family Friendly</li>
                                    </div>
                                </section>
                            )}

                            {event.contributor && (
                                <section className={styles.contributorCard}>
                                    <h3>Event Contributor</h3>
                                    <div className={styles.contributorInfo}>
                                        <img src={event.contributor.avatar} alt={event.contributor.name} className={styles.contributorAvatar} />
                                        <div>
                                            <h4>{event.contributor.name}</h4>
                                            <div className={styles.contributorFlair}>
                                                <i className="lni lni-trophy"></i>
                                                {event.contributor.role}
                                            </div>
                                        </div>
                                    </div>
                                    {event.contributor.stats && (
                                        <div className={styles.contributorStats}>
                                            <div className={styles.statItem}>
                                                <strong>{event.contributor.stats.eventsContributed}</strong>
                                                <span>Events</span>
                                            </div>
                                            <div className={styles.statItem}>
                                                <strong>{event.contributor.stats.memberSince}</strong>
                                                <span>Member Since</span>
                                            </div>
                                        </div>
                                    )}
                                </section>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <div className={styles.similarSection}>
                <h2>You Might Also Like</h2>
                <div className={styles.similarGrid}>
                    {similarEvents.map(event => (
                        <EventCard key={event.id} event={event} />
                    ))}
                </div>
            </div>
        </div>
    )
}

export default EventDetails

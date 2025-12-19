import React, { useState, useEffect } from 'react'
import styles from './Calendar.module.css'
import EventCard from '../components/EventCard'
import { fetchCalendarEvents, fetchEventsByDate } from '../services/api'
import { useAuth } from '../contexts/AuthContext'

const Calendar = () => {
    const [currentDate, setCurrentDate] = useState(new Date())
    const [selectedDate, setSelectedDate] = useState(new Date())
    const [events, setEvents] = useState([])
    const [calendarDates, setCalendarDates] = useState([]) // Dates with events from API
    const { token, user, logout } = useAuth()

    // Calendar calculations
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December']
    const year = currentDate.getFullYear()
    const month = currentDate.getMonth()
    const monthName = monthNames[month]

    // Fetch calendar events when month/year changes
    useEffect(() => {
        const loadCalendarEvents = async () => {
            if (token && user?.email) {
                try {
                    const username = user.email || user.username
                    const data = await fetchCalendarEvents(username, token, monthName, year)
                    
                    // Extract dates from API response
                    if (data.dates && Array.isArray(data.dates)) {
                        setCalendarDates(data.dates)
                    } else {
                        setCalendarDates([])
                    }
                } catch (error) {
                    console.error('Failed to load calendar events:', error)
                    if (error.isInvalidToken) {
                        logout()
                        return
                    }
                    setCalendarDates([])
                }
            }
        }
        loadCalendarEvents()
    }, [token, user, logout, monthName, year])

    // Fetch events for selected date when it changes
    useEffect(() => {
        const loadEventsForDate = async () => {
            if (token && user?.email && selectedDate) {
                try {
                    const username = user.email || user.username
                    // Format date as YYYY-MM-DD using local date (avoid timezone issues)
                    const year = selectedDate.getFullYear()
                    const month = String(selectedDate.getMonth() + 1).padStart(2, '0')
                    const day = String(selectedDate.getDate()).padStart(2, '0')
                    const dateString = `${year}-${month}-${day}`
                    const data = await fetchEventsByDate(username, token, dateString)
                    
                    if (data.events && Array.isArray(data.events)) {
                        // Transform events to match frontend format
                        const transformedEvents = data.events.map(event => {
                            const startDateTime = event.start_date && event.start_time
                                ? new Date(`${event.start_date}T${event.start_time}`)
                                : (event.start_date ? new Date(event.start_date) : null)
                            
                            const endDateTime = event.end_date && event.end_time
                                ? new Date(`${event.end_date}T${event.end_time}`)
                                : (event.end_date ? new Date(event.end_date) : null)
                            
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
                            
                            return {
                                id: event.id,
                                title: event.title || event.name || '',
                                name: event.name || event.title || '',
                                description: event.description || '',
                                image: event.thumb_img || '',
                                location: event.venue_name || event.place || '',
                                category: event.event_type || '',
                                date: startDateTime,
                                endDate: endDateTime,
                                dateString: formatDateRange(startDateTime, endDateTime),
                                source: event.is_eventify_event ? 'official' : 'community',
                                ...event
                            }
                        })
                        setEvents(transformedEvents)
                    } else {
                        setEvents([])
                    }
                } catch (error) {
                    console.error('Failed to load events for date:', error)
                    if (error.isInvalidToken) {
                        logout()
                        return
                    }
                    setEvents([])
                }
            }
        }
        loadEventsForDate()
    }, [token, user, logout, selectedDate])

    const dayNames = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
    const dayOfWeekNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

    const firstDayOfMonth = new Date(year, month, 1)
    const lastDayOfMonth = new Date(year, month + 1, 0)
    const daysInMonth = lastDayOfMonth.getDate()
    const startDayOfWeek = firstDayOfMonth.getDay() // 0 = Sunday
    const startOffset = startDayOfWeek === 0 ? 6 : startDayOfWeek - 1 // Convert to Monday start

    // Get events for selected date (events are already filtered by API for selected date)
    const eventsForSelectedDate = events || []

    // Get dates that have events in current month from API response
    // Filter dates that are in the current month and extract day numbers
    const datesWithEvents = calendarDates
        .filter(dateStr => {
            const date = new Date(dateStr)
            return date.getMonth() === month && date.getFullYear() === year
        })
        .map(dateStr => new Date(dateStr).getDate())

    const handlePrevMonth = () => {
        setCurrentDate(new Date(year, month - 1, 1))
    }

    const handleNextMonth = () => {
        setCurrentDate(new Date(year, month + 1, 1))
    }

    const handleDateClick = (date) => {
        setSelectedDate(new Date(year, month, date))
    }

    const isSelectedDate = (date) => {
        return date === selectedDate.getDate() &&
            month === selectedDate.getMonth() &&
            year === selectedDate.getFullYear()
    }

    const isToday = (date) => {
        const today = new Date()
        return date === today.getDate() &&
            month === today.getMonth() &&
            year === today.getFullYear()
    }

    return (
        <div className={styles.container}>
            <div className={styles.calendarSection}>
                <div className={styles.header}>
                    <button className={styles.navBtn} onClick={handlePrevMonth}>
                        <i className="lni lni-chevron-left"></i>
                    </button>
                    <div className={styles.monthYear}>
                        <span className={styles.monthName}>{monthName}</span>
                        <span className={styles.yearName}>{year}</span>
                    </div>
                    <button className={styles.navBtn} onClick={handleNextMonth}>
                        <i className="lni lni-chevron-right"></i>
                    </button>
                </div>

                <div className={styles.grid}>
                    {dayNames.map(day => (
                        <div key={day} className={styles.dayLabel}>{day}</div>
                    ))}
                    {/* Empty slots for start offset */}
                    {Array(startOffset).fill(null).map((_, i) => (
                        <div key={`empty-${i}`} />
                    ))}
                    {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(date => (
                        <div
                            key={date}
                            className={`${styles.dateCell} ${isSelectedDate(date) ? styles.selected : ''} ${isToday(date) ? styles.today : ''}`}
                            onClick={() => handleDateClick(date)}
                        >
                            {date}
                            {datesWithEvents.includes(date) && (
                                <div className={styles.eventIndicator}>
                                    <div className={styles.eventDot}></div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            <div className={styles.eventListSection}>
                <div className={styles.selectedDateHeader}>
                    <div className={styles.dateBadge}>
                        <span className={styles.dateNum}>{selectedDate.getDate()}</span>
                        <span className={styles.dateMonth}>{monthNames[selectedDate.getMonth()].substring(0, 3).toUpperCase()}</span>
                    </div>
                    <div>
                        <h2 className={styles.fullDate}>
                            {dayOfWeekNames[selectedDate.getDay()]}, {selectedDate.getDate()} {monthNames[selectedDate.getMonth()]}, {selectedDate.getFullYear()}
                        </h2>
                        <p className={styles.eventCount}>{eventsForSelectedDate.length} Event{eventsForSelectedDate.length !== 1 ? 's' : ''}</p>
                    </div>
                </div>

                <div className={styles.eventList}>
                    {eventsForSelectedDate.length > 0 ? (
                        eventsForSelectedDate.map(event => (
                            <EventCard key={event.id} event={{ ...event, date: event.dateString }} />
                        ))
                    ) : (
                        <div className={styles.noEvents}>
                            <i className="lni lni-calendar"></i>
                            <p>No events scheduled for this date</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default Calendar

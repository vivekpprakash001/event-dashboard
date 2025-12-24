import React from 'react'
import { Link } from 'react-router-dom'
import styles from './EventCard.module.css'

const EventCard = ({ event }) => {
    const formatEventDate = (dateString) => {
        // If dateString doesn't exist or is empty, return "All Year Event"
        if (!dateString || dateString.trim() === '') {
            return 'All Year Event'
        }

        // Check if dateString matches dd/mm/yyyy pattern
        const datePattern = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/
        const match = dateString.match(datePattern)

        if (match) {
            const day = parseInt(match[1], 10)
            const month = parseInt(match[2], 10) - 1 // JavaScript months are 0-indexed
            const year = parseInt(match[3], 10)

            // Validate the date
            const date = new Date(year, month, day)
            if (date.getDate() === day && date.getMonth() === month && date.getFullYear() === year) {
                const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
                const shortYear = year.toString().slice(-2)
                return `${day} ${months[month]} ${shortYear}`
            }
        }

        // If it doesn't match the pattern or is invalid, return the original string
        return dateString
    }

    return (
        <Link to={`/event/${event.id}`} className={styles.card}>
            <div className={styles.imageWrapper}>
                <img src={event.image} alt={event.title} className={styles.image} />
                {event.source === 'official' && (
                    <span className={`${styles.badge} ${styles.badgeGold}`}>
                        <i className="lni lni-star-fill"></i> Added by Eventify Team
                    </span>
                )}
                {event.source === 'community' && (
                    <span className={`${styles.badge} ${styles.badgeSilver}`}>
                        <i className="lni lni-users"></i> Community Contribution
                    </span>
                )}
            </div>
            <div className={styles.content}>
                <h3 className={styles.title}>{event.title}</h3>
                <div className={styles.meta}>
                    <span className={styles.date}>
                        <i className="lni lni-calendar"></i> {formatEventDate(event.dateString)}
                    </span>
                    <span className={styles.location}>
                        <i className="lni lni-map-marker"></i> {event.location}
                    </span>
                </div>
            </div>
        </Link>
    )
}

export default EventCard

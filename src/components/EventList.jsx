import React from 'react'
import EventCard from './EventCard'
import styles from './EventList.module.css'

const EventList = ({ events }) => {
    if (!events || events.length === 0) {
        return <div className={styles.empty}>No events found.</div>
    }

    return (
        <div className={styles.grid}>
            {events.map(event => (
                <EventCard key={event.id} event={event} />
            ))}
        </div>
    )
}

export default EventList

import React from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import styles from './Sidebar.module.css'
import logo from '../assets/logo_1.png'
import ScheduleCallModal from './ScheduleCallModal'

const Sidebar = ({ isMobileMenuOpen, onClose }) => {
    const [isHomeOpen, setIsHomeOpen] = React.useState(true)
    const [isScheduleModalOpen, setIsScheduleModalOpen] = React.useState(false)
    const location = useLocation()

    // Close mobile menu when route changes
    React.useEffect(() => {
        if (isMobileMenuOpen) {
            onClose()
        }
    }, [location.pathname])

    return (
        <aside className={`${styles.sidebar} ${isMobileMenuOpen ? styles.mobileOpen : ''}`}>
            {isMobileMenuOpen && (
                <button 
                    className={styles.closeButton}
                    onClick={onClose}
                    aria-label="Close menu"
                >
                    <i className="lni lni-close"></i>
                </button>
            )}
            <div className={styles.logo}>
                <img src={logo} alt="Eventify" />
            </div>

            <nav className={styles.nav}>
                <div className={styles.navGroup}>
                    <NavLink
                        to="/home"
                        className={({ isActive }) => `${styles.item} ${isActive ? styles.active : ''}`}
                        onClick={(e) => {
                            // Prevent navigation if clicking the toggle area, or just always toggle?
                            // Let's allow navigation AND toggle, or just toggle if already active.
                            // For now, simple toggle on click
                            // setIsHomeOpen(!isHomeOpen)
                        }}
                    >
                        <i className={`lni lni-home ${styles.icon}`}></i>
                        Home
                        <i
                            className={`lni lni-chevron-down ${styles.toggleIcon} ${isHomeOpen ? styles.open : ''}`}
                            onClick={(e) => {
                                e.preventDefault()
                                setIsHomeOpen(!isHomeOpen)
                            }}
                        ></i>
                    </NavLink>

                    {isHomeOpen && (
                        <div className={styles.subMenu}>
                            {/* <NavLink to="/events-near-you" className={styles.subItem}>
                                <i className="lni lni-map-marker"></i>
                                Events near you
                            </NavLink>
                            <NavLink to="/upcoming-events" className={styles.subItem}>
                                <i className="lni lni-calendar"></i>
                                Upcoming events
                            </NavLink> */}
                        </div>
                    )}
                </div>
                <NavLink
                    to="/calendar"
                    className={({ isActive }) => `${styles.item} ${isActive ? styles.active : ''}`}
                >
                    <i className={`lni lni-calendar ${styles.icon}`}></i>
                    Calendar
                </NavLink>
                {/* <NavLink
                    to="/contribute"
                    className={({ isActive }) => `${styles.item} ${isActive ? styles.active : ''}`}
                >
                    <i className={`lni lni-plus ${styles.icon}`}></i>
                    Contribute
                </NavLink> */}

                <div className={styles.divider}></div>

                {/* <button className={styles.item} disabled>
                    <i className={`lni lni-trophy ${styles.icon}`}></i>
                    Leaderboard
                    <span className={styles.comingSoon}>Soon</span>
                </button> */}
            </nav>

            <div className={styles.ctaCard}>
                <div className={styles.borderAnimation}></div>
                <div className={styles.ctaIcon}>
                    <i className="lni lni-rocket"></i>
                </div>
                <h3 className={styles.ctaTitle}>Hosting a private or ticketed event?</h3>
                <p className={styles.ctaText}>Schedule a call back for setting up event.</p>
                <button className={styles.ctaButton} onClick={() => setIsScheduleModalOpen(true)}>
                    <i className="lni lni-phone"></i> Schedule Call
                </button>
            </div>

            <ScheduleCallModal
                isOpen={isScheduleModalOpen}
                onClose={() => setIsScheduleModalOpen(false)}
            />
        </aside>
    )
}

export default Sidebar

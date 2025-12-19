import React from 'react'
import styles from './WelcomeBanner.module.css'
import { useAuth } from '../contexts/AuthContext'

const WelcomeBanner = () => {
    const { user } = useAuth()
    
    // Get user display name - prioritize first_name/last_name from backend, then fallback to username/email
    const getUserDisplayName = () => {
        if (!user) return 'Guest'
        
        // Check for first_name/last_name (backend format) first
        if ((user.first_name || user.firstname || user.firstName) && (user.last_name || user.lastname || user.lastName)) {
            return `${user.first_name || user.firstname || user.firstName} ${user.last_name || user.lastname || user.lastName}`
        }
        
        // Fallback to username or email
        return user.username || user.email || 'Guest'
    }
    
    return (
        <div className={styles.banner}>
            <div className={styles.content}>
                <p className={styles.greeting}>Welcome Back,</p>
                <h1 className={styles.username}>{getUserDisplayName()}</h1>
            </div>
{/* 
            <div className={styles.featuredList}>
                <div className={styles.featuredCard}>
                    <img
                        src="https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=400&q=80"
                        className={styles.featuredImage}
                        alt="Event"
                    />
                    <div className={styles.featuredInfo}>
                        <h4>International Music Festival...</h4>
                        <p>22 Jan - 24 Jan</p>
                        <p className={styles.subtext}>Cultural Hall, Brookefield</p>
                    </div>
                </div>

                <div className={styles.featuredCard}>
                    <img
                        src="https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=400&q=80"
                        className={styles.featuredImage}
                        alt="Event"
                    />
                    <div className={styles.featuredInfo}>
                        <h4>International Music Festival...</h4>
                        <p>22 Jan - 24 Jan</p>
                        <p className={styles.subtext}>Cultural Hall, Brookefield</p>
                    </div>
                </div>

                <div className={styles.moreCount}>
                    +2
                </div>
            </div> */}
        </div>
    )
}

export default WelcomeBanner

import React from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import styles from './Profile.module.css'

const Profile = () => {
    const { user } = useAuth()
    
    // Debug: Log user data to console
    React.useEffect(() => {
        console.log('Profile page - User data:', user)
    }, [user])
    
    // Get user display name
    const getUserDisplayName = () => {
        if (!user) return 'Loading...'
        
        if ((user.first_name || user.firstname) && (user.last_name || user.lastname)) {
            return `${user.first_name || user.firstname} ${user.last_name || user.lastname}`
        }
        return user.first_name || user.firstname || user.last_name || user.lastname || user.username || user.email || 'User'
    }
    
    // Get profile photo - prioritize profile_photo from backend
    const getProfilePhoto = () => {
        if (!user) return 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80'
        // Check profile_photo first (this is the URL from backend login/update API)
        return user.profile_photo || user.profile_photo_url || user.avatar || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80'
    }
    
    // Get pincode from user or localStorage
    const getPincode = () => {
        if (!user) return null
        const pincode = user.pincode || user.pincode_number || user.user_pincode
        if (pincode) return pincode
        // Fallback to localStorage
        try {
            return localStorage.getItem('event_pincode')
        } catch (e) {
            return null
        }
    }

    if (!user) {
        return (
            <div className={styles.container}>
                <div className={styles.profileHeader}>
                    <div className={styles.userInfo}>
                        <div className={styles.avatarWrapper}>
                            <img
                                src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"
                                alt="Profile"
                                className={styles.avatar}
                            />
                        </div>
                        <div className={styles.userDetails}>
                            <h1 className={styles.name}>Loading...</h1>
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    const pincode = getPincode()

    return (
        <div className={styles.container}>
            <div className={styles.profileHeader}>
                <Link to="/profile/edit" className={styles.editBtn}>
                    <i className="lni lni-pencil"></i>
                </Link>
                <div className={styles.userInfo}>
                    <div className={styles.avatarWrapper}>
                        <img
                            src={getProfilePhoto()}
                            alt="Profile"
                            className={styles.avatar}
                        />
                    </div>
                    <div className={styles.userDetails}>
                        <h1 className={styles.name}>{getUserDisplayName()}</h1>
                        
                        {user.email && (
                            <div className={styles.detailRow}>
                                <div className={styles.detailItem}>
                                    <i className="lni lni-envelope"></i>
                                    <div className={styles.detailContent}>
                                        <span className={styles.detailLabel}>Email:</span>
                                        <span className={styles.detailValue}>{user.email}</span>
                                    </div>
                                </div>
                            </div>
                        )}
                        
                        {(user.phone_number || user.phone) && (
                            <div className={styles.detailRow}>
                                <div className={styles.detailItem}>
                                    <i className="lni lni-phone"></i>
                                    <div className={styles.detailContent}>
                                        <span className={styles.detailLabel}>Phone Number:</span>
                                        <span className={styles.detailValue}>{user.phone_number || user.phone}</span>
                                    </div>
                                </div>
                            </div>
                        )}
                        
                        {pincode && (
                            <div className={styles.detailRow}>
                                <div className={styles.detailItem}>
                                    <i className="lni lni-map-marker"></i>
                                    <div className={styles.detailContent}>
                                        <span className={styles.detailLabel}>Pincode:</span>
                                        <span className={styles.detailValue}>{pincode}</span>
                                    </div>
                                </div>
                            </div>
                        )}
                        
                        {user.district && (
                            <div className={styles.detailRow}>
                                <div className={styles.detailItem}>
                                    <i className="lni lni-map"></i>
                                    <div className={styles.detailContent}>
                                        <span className={styles.detailLabel}>District:</span>
                                        <span className={styles.detailValue}>{user.district}</span>
                                    </div>
                                </div>
                            </div>
                        )}
                        
                        {user.state && (
                            <div className={styles.detailRow}>
                                <div className={styles.detailItem}>
                                    <i className="lni lni-target"></i>
                                    <div className={styles.detailContent}>
                                        <span className={styles.detailLabel}>State:</span>
                                        <span className={styles.detailValue}>{user.state}</span>
                                    </div>
                                </div>
                            </div>
                        )}
                        
                        {user.country && (
                            <div className={styles.detailRow}>
                                <div className={styles.detailItem}>
                                    <i className="lni lni-world"></i>
                                    <div className={styles.detailContent}>
                                        <span className={styles.detailLabel}>Country:</span>
                                        <span className={styles.detailValue}>{user.country}</span>
                                    </div>
                                </div>
                            </div>
                        )}
                        
                        {user.place && (
                            <div className={styles.detailRow}>
                                <div className={styles.detailItem}>
                                    <i className="lni lni-map-marker"></i>
                                    <div className={styles.detailContent}>
                                        <span className={styles.detailLabel}>Place:</span>
                                        <span className={styles.detailValue}>{user.place}</span>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Profile

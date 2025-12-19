import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { updateProfile } from '../services/api'
import styles from './EditProfile.module.css'

const EditProfile = () => {
    const navigate = useNavigate()
    const { user, token, updateUser, logout } = useAuth()
    const fileInputRef = useRef(null)
    
    // Initialize form data from user context
    const [formData, setFormData] = useState({
        first_name: '',
        last_name: '',
        email: '',
        phone_number: '',
        pincode: '',
        district: '',
        state: '',
        country: '',
        place: ''
    })
    
    const [profilePhoto, setProfilePhoto] = useState(null) // File object for new photo
    const [profilePhotoPreview, setProfilePhotoPreview] = useState(null) // URL for preview
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [fieldErrors, setFieldErrors] = useState({})

    // Initialize form data when user data is available
    useEffect(() => {
        if (user) {
            setFormData({
                first_name: user.first_name || user.firstname || '',
                last_name: user.last_name || user.lastname || '',
                email: user.email || '',
                phone_number: user.phone_number || '',
                pincode: user.pincode || user.pincode_number || user.user_pincode || localStorage.getItem('event_pincode') || '',
                district: user.district || '',
                state: user.state || '',
                country: user.country || '',
                place: user.place || ''
            })
            // Set initial photo preview if user has a profile photo URL
            // Prioritize profile_photo from backend (login API response)
            const initialPhotoUrl = user.profile_photo || user.profile_photo_url || user.avatar
            if (initialPhotoUrl) {
                setProfilePhotoPreview(initialPhotoUrl)
            }
        }
    }, [user])

    const handleChange = (e) => {
        const { name, value } = e.target
        setFormData(prev => ({ ...prev, [name]: value }))
        // Clear field-specific error when user types
        if (fieldErrors[name]) {
            setFieldErrors(prev => {
                const newErrors = { ...prev }
                delete newErrors[name]
                return newErrors
            })
        }
        setError('') // Clear general error
    }

    const handlePhotoChange = (e) => {
        const file = e.target.files?.[0]
        if (file) {
            // Validate file type
            if (!file.type.startsWith('image/')) {
                setError('Please select a valid image file')
                return
            }
            
            // Validate file size (e.g., max 5MB)
            if (file.size > 5 * 1024 * 1024) {
                setError('Image size should be less than 5MB')
                return
            }
            
            setProfilePhoto(file)
            // Create preview URL
            const reader = new FileReader()
            reader.onloadend = () => {
                setProfilePhotoPreview(reader.result)
            }
            reader.readAsDataURL(file)
            setError('') // Clear error
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        setFieldErrors({})
        setLoading(true)

        try {
            if (!token || !user?.email) {
                throw new Error('User not authenticated')
            }

            const username = user.email || user.username
            
            // Call update profile API
            const responseData = await updateProfile(
                username,
                token,
                formData.first_name,
                formData.last_name,
                formData.email,
                formData.phone_number,
                formData.pincode,
                formData.district,
                formData.state,
                formData.country,
                formData.place,
                profilePhoto // File object or null
            )

            // Update user data in context
            // The API response might contain user object or profile_photo directly
            // Check multiple possible locations for the profile photo URL
            const profilePhotoUrl = responseData.profile_photo || 
                                   responseData.profile_photo_url || 
                                   responseData.user?.profile_photo || 
                                   responseData.user?.profile_photo_url
            
            // Use new profile photo from API, or preserve existing one
            const finalProfilePhoto = profilePhotoUrl || user.profile_photo || user.profile_photo_url
            
            // Merge user data - responseData.user first, then override with explicit fields
            const updatedUserData = {
                ...user,
                ...(responseData.user || {}), // Merge any additional data from API response first
                // Then override with form data (to ensure form values take precedence)
                first_name: formData.first_name,
                last_name: formData.last_name,
                email: formData.email,
                phone_number: formData.phone_number,
                pincode: formData.pincode,
                district: formData.district,
                state: formData.state,
                country: formData.country,
                place: formData.place,
                // Update profile_photo URL - use new one from API or preserve existing
                // This must be last to override anything from responseData.user
                ...(finalProfilePhoto && { 
                    profile_photo: finalProfilePhoto, 
                    profile_photo_url: finalProfilePhoto 
                })
            }
            
            updateUser(updatedUserData)

            // Update pincode in localStorage if it changed
            const currentPincode = localStorage.getItem('event_pincode')
            if (formData.pincode !== currentPincode) {
                if (formData.pincode) {
                    localStorage.setItem('event_pincode', formData.pincode)
                } else {
                    localStorage.removeItem('event_pincode')
                }
                // Dispatch event to notify other components of pincode change
                window.dispatchEvent(new CustomEvent('pincode-changed', { detail: { pincode: formData.pincode } }))
            }

            // Navigate back to profile page
            navigate('/profile')
        } catch (err) {
            console.error('Profile update error:', err)
            
            if (err.isInvalidToken) {
                logout()
                return
            }
            
            // Handle field-specific errors
            if (err.errors && typeof err.errors === 'object') {
                setFieldErrors(err.errors)
                setError(Object.values(err.errors).flat().join(', '))
            } else {
                setError(err.message || 'Failed to update profile. Please try again.')
            }
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h1 className={styles.title}>Edit Profile</h1>
            </div>

            {error && (
                <div className={styles.errorMessage}>
                    {error}
                </div>
            )}

            <form className={styles.form} onSubmit={handleSubmit}>
                <div className={styles.avatarSection}>
                    <div className={styles.avatarWrapper}>
                        <img 
                            src={profilePhotoPreview || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80'} 
                            alt="Profile" 
                            className={styles.avatar} 
                        />
                        <div 
                            className={styles.avatarOverlay}
                            onClick={() => fileInputRef.current?.click()}
                        >
                            <i className="lni lni-camera"></i>
                        </div>
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handlePhotoChange}
                            style={{ display: 'none' }}
                        />
                    </div>
                    <button 
                        type="button" 
                        className={styles.changePhotoBtn}
                        onClick={() => fileInputRef.current?.click()}
                    >
                        Change Photo
                    </button>
                    {fieldErrors.profile_photo && (
                        <div className={styles.fieldError}>{fieldErrors.profile_photo}</div>
                    )}
                </div>

                <div className={styles.nameRow}>
                    <div className={styles.formGroup}>
                        <label className={styles.label} htmlFor="first_name">First Name</label>
                        <input
                            type="text"
                            id="first_name"
                            name="first_name"
                            value={formData.first_name}
                            onChange={handleChange}
                            className={`${styles.input} ${fieldErrors.first_name ? styles.inputError : ''}`}
                            required
                        />
                        {fieldErrors.first_name && (
                            <div className={styles.fieldError}>
                                {Array.isArray(fieldErrors.first_name) 
                                    ? fieldErrors.first_name.join(', ') 
                                    : fieldErrors.first_name}
                            </div>
                        )}
                    </div>

                    <div className={styles.formGroup}>
                        <label className={styles.label} htmlFor="last_name">Last Name</label>
                        <input
                            type="text"
                            id="last_name"
                            name="last_name"
                            value={formData.last_name}
                            onChange={handleChange}
                            className={`${styles.input} ${fieldErrors.last_name ? styles.inputError : ''}`}
                            required
                        />
                        {fieldErrors.last_name && (
                            <div className={styles.fieldError}>
                                {Array.isArray(fieldErrors.last_name) 
                                    ? fieldErrors.last_name.join(', ') 
                                    : fieldErrors.last_name}
                            </div>
                        )}
                    </div>
                </div>

                <div className={styles.formGroup}>
                    <label className={styles.label} htmlFor="email">Email Address</label>
                    <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        className={`${styles.input} ${fieldErrors.email ? styles.inputError : ''}`}
                        required
                    />
                    {fieldErrors.email && (
                        <div className={styles.fieldError}>
                            {Array.isArray(fieldErrors.email) 
                                ? fieldErrors.email.join(', ') 
                                : fieldErrors.email}
                        </div>
                    )}
                </div>

                <div className={styles.formGroup}>
                    <label className={styles.label} htmlFor="phone_number">Phone Number</label>
                    <input
                        type="tel"
                        id="phone_number"
                        name="phone_number"
                        value={formData.phone_number}
                        onChange={handleChange}
                        className={`${styles.input} ${fieldErrors.phone_number ? styles.inputError : ''}`}
                        required
                    />
                    {fieldErrors.phone_number && (
                        <div className={styles.fieldError}>
                            {Array.isArray(fieldErrors.phone_number) 
                                ? fieldErrors.phone_number.join(', ') 
                                : fieldErrors.phone_number}
                        </div>
                    )}
                </div>

                <div className={styles.formGroup}>
                    <label className={styles.label} htmlFor="pincode">Pincode</label>
                    <input
                        type="text"
                        id="pincode"
                        name="pincode"
                        value={formData.pincode}
                        onChange={handleChange}
                        className={`${styles.input} ${fieldErrors.pincode ? styles.inputError : ''}`}
                        placeholder="Enter 6-digit pincode"
                        maxLength={6}
                        pattern="[0-9]{6}"
                    />
                    {fieldErrors.pincode && (
                        <div className={styles.fieldError}>
                            {Array.isArray(fieldErrors.pincode) 
                                ? fieldErrors.pincode.join(', ') 
                                : fieldErrors.pincode}
                        </div>
                    )}
                </div>

                <div className={styles.formGroup}>
                    <label className={styles.label} htmlFor="district">District</label>
                    <input
                        type="text"
                        id="district"
                        name="district"
                        value={formData.district}
                        onChange={handleChange}
                        className={`${styles.input} ${fieldErrors.district ? styles.inputError : ''}`}
                        placeholder="Enter district"
                    />
                    {fieldErrors.district && (
                        <div className={styles.fieldError}>
                            {Array.isArray(fieldErrors.district) 
                                ? fieldErrors.district.join(', ') 
                                : fieldErrors.district}
                        </div>
                    )}
                </div>

                <div className={styles.formGroup}>
                    <label className={styles.label} htmlFor="state">State</label>
                    <input
                        type="text"
                        id="state"
                        name="state"
                        value={formData.state}
                        onChange={handleChange}
                        className={`${styles.input} ${fieldErrors.state ? styles.inputError : ''}`}
                        placeholder="Enter state"
                    />
                    {fieldErrors.state && (
                        <div className={styles.fieldError}>
                            {Array.isArray(fieldErrors.state) 
                                ? fieldErrors.state.join(', ') 
                                : fieldErrors.state}
                        </div>
                    )}
                </div>

                <div className={styles.formGroup}>
                    <label className={styles.label} htmlFor="country">Country</label>
                    <input
                        type="text"
                        id="country"
                        name="country"
                        value={formData.country}
                        onChange={handleChange}
                        className={`${styles.input} ${fieldErrors.country ? styles.inputError : ''}`}
                        placeholder="Enter country"
                    />
                    {fieldErrors.country && (
                        <div className={styles.fieldError}>
                            {Array.isArray(fieldErrors.country) 
                                ? fieldErrors.country.join(', ') 
                                : fieldErrors.country}
                        </div>
                    )}
                </div>

                <div className={styles.formGroup}>
                    <label className={styles.label} htmlFor="place">Place</label>
                    <input
                        type="text"
                        id="place"
                        name="place"
                        value={formData.place}
                        onChange={handleChange}
                        className={`${styles.input} ${fieldErrors.place ? styles.inputError : ''}`}
                        placeholder="Enter place"
                    />
                    {fieldErrors.place && (
                        <div className={styles.fieldError}>
                            {Array.isArray(fieldErrors.place) 
                                ? fieldErrors.place.join(', ') 
                                : fieldErrors.place}
                        </div>
                    )}
                </div>

                <div className={styles.actions}>
                    <button
                        type="button"
                        className={styles.cancelBtn}
                        onClick={() => navigate('/profile')}
                        disabled={loading}
                    >
                        Cancel
                    </button>
                    <button 
                        type="submit" 
                        className={styles.saveBtn}
                        disabled={loading}
                    >
                        {loading ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            </form>
        </div>
    )
}

export default EditProfile

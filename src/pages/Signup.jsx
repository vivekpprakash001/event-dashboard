import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import styles from './Login.module.css' // Reusing Login styles for consistency
import logo from '../assets/logo_1.png'
import { register } from '../services/api'
import { useAuth } from '../contexts/AuthContext'

const Signup = () => {
    const navigate = useNavigate()
    const { login: setUser, setLoading, loading } = useAuth()
    const [firstName, setFirstName] = useState('')
    const [lastName, setLastName] = useState('')
    const [email, setEmail] = useState('')
    const [phoneNumber, setPhoneNumber] = useState('')
    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [passwordError, setPasswordError] = useState('')
    const [error, setError] = useState('')
    const [emailError, setEmailError] = useState('')
    const [phoneNumberError, setPhoneNumberError] = useState('')

    const handleSignup = async (e) => {
        e.preventDefault()
        
        // Clear previous errors
        setError('')
        setEmailError('')
        setPhoneNumberError('')
        setPasswordError('')
        
        // Validate password match
        if (password !== confirmPassword) {
            setPasswordError('Passwords do not match')
            return
        }
        
        setLoading(true)
        
        try {
            const responseData = await register(firstName, lastName, email, phoneNumber, password, confirmPassword)
            
            // Extract token from response
            const token = responseData.token
            
            if (!token) {
                throw new Error('Token not received from registration response')
            }
            
            // Create userData object
            const userData = {
                first_name: firstName,
                last_name: lastName,
                email: email,
                phone_number: phoneNumber,
                username: email // Use email as username
            }
            
            // Auto-login the user
            setUser(userData, token)
            
            // Navigate to home
            navigate('/home')
        } catch (err) {
            // Handle field-specific errors
            if (err.errors && typeof err.errors === 'object') {
                if (err.errors.email && Array.isArray(err.errors.email)) {
                    setEmailError(err.errors.email.join(', '))
                }
                if (err.errors.phone_number && Array.isArray(err.errors.phone_number)) {
                    setPhoneNumberError(err.errors.phone_number.join(', '))
                }
                // Set general error as fallback if no field-specific errors handled
                if (!err.errors.email && !err.errors.phone_number) {
                    setError(err.message || 'Registration failed. Please check your input.')
                }
            } else {
                // Handle general error messages
                setError(err.message || 'Registration failed. Please try again.')
            }
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className={styles.wrapper}>
            <div className={styles.container}>
                <div className={styles.leftPanel}>
                    <div className={styles.brand}>
                        <img src={logo} alt="Eventify" />
                    </div>
                    <div className={styles.welcomeMessage}>
                        <h2>Join the Community!</h2>
                        <p>Create an account to discover amazing events, book tickets, and connect with people.</p>
                    </div>
                </div>

                <div className={styles.rightPanel}>
                    <div className={styles.formWrapper}>
                        <div className={styles.header}>
                            <h2>Create Account</h2>
                            <p>Please enter your details to sign up</p>
                        </div>

                        <form className={styles.form} onSubmit={handleSignup}>
                            {error && (
                                <div style={{ color: 'red', marginBottom: '16px', padding: '8px', backgroundColor: '#fee', borderRadius: '4px' }}>
                                    {error}
                                </div>
                            )}
                            <div style={{ display: 'flex', gap: '16px' }}>
                                <div className={styles.inputGroup} style={{ flex: 1 }}>
                                    <label htmlFor="firstName">First Name</label>
                                    <div className={styles.inputWrapper}>
                                        <i className="lni lni-user"></i>
                                        <input 
                                            type="text" 
                                            id="firstName" 
                                            placeholder="First name" 
                                            value={firstName}
                                            onChange={(e) => setFirstName(e.target.value)}
                                            required 
                                        />
                                    </div>
                                </div>

                                <div className={styles.inputGroup} style={{ flex: 1 }}>
                                    <label htmlFor="lastName">Last Name</label>
                                <div className={styles.inputWrapper}>
                                    <i className="lni lni-user"></i>
                                        <input 
                                            type="text" 
                                            id="lastName" 
                                            placeholder="Last name" 
                                            value={lastName}
                                            onChange={(e) => setLastName(e.target.value)}
                                            required 
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className={styles.inputGroup}>
                                <label htmlFor="email">Email Address</label>
                                <div className={styles.inputWrapper}>
                                    <i className="lni lni-envelope"></i>
                                    <input 
                                        type="email" 
                                        id="email" 
                                        placeholder="Enter your email" 
                                        value={email}
                                        onChange={(e) => {
                                            setEmail(e.target.value)
                                            setEmailError('')
                                            setError('')
                                        }}
                                        required 
                                    />
                                </div>
                                {emailError && (
                                    <span style={{ color: '#EF4444', fontSize: '14px', marginTop: '4px', display: 'block' }}>
                                        {emailError}
                                    </span>
                                )}
                            </div>

                            <div className={styles.inputGroup}>
                                <label htmlFor="phoneNumber">Phone Number</label>
                                <div className={styles.inputWrapper}>
                                    <i className="lni lni-phone"></i>
                                    <input 
                                        type="tel" 
                                        id="phoneNumber" 
                                        placeholder="Enter your phone number" 
                                        value={phoneNumber}
                                        onChange={(e) => {
                                            setPhoneNumber(e.target.value)
                                            setPhoneNumberError('')
                                            setError('')
                                        }}
                                        required 
                                    />
                                </div>
                                {phoneNumberError && (
                                    <span style={{ color: '#EF4444', fontSize: '14px', marginTop: '4px', display: 'block' }}>
                                        {phoneNumberError}
                                    </span>
                                )}
                            </div>

                            <div className={styles.inputGroup}>
                                <label htmlFor="password">Password</label>
                                <div className={styles.inputWrapper}>
                                    <i className="lni lni-lock"></i>
                                    <input 
                                        type="password" 
                                        id="password" 
                                        placeholder="Create a password" 
                                        value={password}
                                        onChange={(e) => {
                                            setPassword(e.target.value)
                                            if (confirmPassword && e.target.value !== confirmPassword) {
                                                setPasswordError('Passwords do not match')
                                            } else {
                                                setPasswordError('')
                                            }
                                        }}
                                        required 
                                    />
                                </div>
                            </div>

                            <div className={styles.inputGroup}>
                                <label htmlFor="confirmPassword">Confirm Password</label>
                                <div className={styles.inputWrapper}>
                                    <i className="lni lni-lock"></i>
                                    <input 
                                        type="password" 
                                        id="confirmPassword" 
                                        placeholder="Confirm your password" 
                                        value={confirmPassword}
                                        onChange={(e) => {
                                            setConfirmPassword(e.target.value)
                                            if (password && e.target.value !== password) {
                                                setPasswordError('Passwords do not match')
                                            } else {
                                                setPasswordError('')
                                            }
                                        }}
                                        required 
                                    />
                                </div>
                                {passwordError && (
                                    <span style={{ color: '#EF4444', fontSize: '14px', marginTop: '4px', display: 'block' }}>
                                        {passwordError}
                                    </span>
                                )}
                            </div>

                            <button type="submit" className={styles.submitBtn} disabled={loading}>
                                {loading ? 'Signing Up...' : 'Sign Up'}
                            </button>
                        </form>

                        {/* <div className={styles.divider}>
                            <span>Or sign up with</span>
                        </div>

                        <div className={styles.socialButtons}>
                            <button className={styles.socialBtn}>
                                <i className="lni lni-google"></i>
                                <span>Google</span>
                            </button>
                            <button className={styles.socialBtn}>
                                <i className="lni lni-facebook-original"></i>
                                <span>Facebook</span>
                            </button>
                            <button className={styles.socialBtn}>
                                <i className="lni lni-microsoft"></i>
                                <span>Microsoft</span>
                            </button>
                        </div> */}

                        <p className={styles.footer}>
                            Already have an account? <Link to="/login">Sign in</Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Signup

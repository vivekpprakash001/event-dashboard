import React, { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import styles from './Login.module.css'
import logo from '../assets/logo.png'
import { useAuth } from '../contexts/AuthContext'
import { login as loginAPI } from '../services/api'

const Login = () => {
    const [isAnimating, setIsAnimating] = useState(false)
    const [email, setEmail] = useState('vivek@bshtech.net')
    const [password, setPassword] = useState('q1w2e3r4')
    const [error, setError] = useState('')
    const navigate = useNavigate()
    const { login: setUser, setLoading, user, token } = useAuth()

    // Redirect if already logged in
    useEffect(() => {
        if (user && token) {
            navigate('/home', { replace: true })
        }
    }, [user, token, navigate])

    const handleLogin = async (e) => {
        e.preventDefault()
        setError('')
        setLoading(true)

        try {
            console.log('Login attempt with email:', email)
            // Pass email as username (backend may accept email as username)
            const responseData = await loginAPI(email, password)
            console.log('Login API response:', responseData)
            // Extract token from response (could be token, access_token, etc.)
            const token = responseData.token || responseData.access_token || responseData.authToken
            // Extract user data (everything except token)
            const { token: _, access_token: __, authToken: ___, ...userData } = responseData
            
            if (!token) {
                throw new Error('Token not received from login response')
            }

            // Ensure email/username is stored in userData
            const userDataWithEmail = {
                ...userData,
                email: userData.email || email,
                username: userData.username || email
            }

            setUser(userDataWithEmail, token)
            setIsAnimating(true)

            // Wait for animation to finish before navigating
            setTimeout(() => {
                navigate('/home')
                setLoading(false)
            }, 1500) // Match this with CSS transition duration
        } catch (err) {
            setError(err.message || 'Login failed. Please try again.')
            setLoading(false)
        }
    }

    return (
        <div className={styles.wrapper}>

            {/* Login Overlay */}
            <div className={`${styles.container} ${isAnimating ? styles.splitOpen : ''}`}>
                <div className={styles.leftPanel}>
                    <div className={styles.brand}>
                        <img src={logo} alt="Eventify" />
                    </div>
                    <div className={styles.welcomeMessage}>
                        <h2>Welcome Back!</h2>
                        <p>Sign in to access your dashboard, manage events, and stay connected.</p>
                    </div>
                </div>

                <div className={styles.rightPanel}>
                    <div className={styles.formWrapper}>
                        <div className={styles.header}>
                            <h2>Sign In</h2>
                            <p>Please enter your details to continue</p>
                        </div>

                        <form className={styles.form} onSubmit={handleLogin}>
                            {error && (
                                <div className={styles.errorMessage} style={{ color: 'red', marginBottom: '16px', padding: '8px', backgroundColor: '#fee', borderRadius: '4px' }}>
                                    {error}
                                </div>
                            )}
                            <div className={styles.inputGroup}>
                                <label htmlFor="email">Email Address</label>
                                <div className={styles.inputWrapper}>
                                    <i className="lni lni-envelope"></i>
                                    <input 
                                        type="email" 
                                        id="email" 
                                        placeholder="Enter your email" 
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>

                            <div className={styles.inputGroup}>
                                <label htmlFor="password">Password</label>
                                <div className={styles.inputWrapper}>
                                    <i className="lni lni-lock"></i>
                                    <input 
                                        type="password" 
                                        id="password" 
                                        placeholder="Enter your password" 
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>

                            <div className={styles.actions}>
                                <label className={styles.checkbox}>
                                    <input type="checkbox" />
                                    <span>Remember me</span>
                                </label>
                                <a href="#" className={styles.forgotPassword}>Forgot Password?</a>
                            </div>

                            <button type="submit" className={styles.submitBtn}>
                                Sign In
                            </button>
                        </form>

                        {/* <div className={styles.divider}>
                            <span>Or continue with</span>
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
                            Don't have an account? <Link to="/signup">Sign up</Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Login

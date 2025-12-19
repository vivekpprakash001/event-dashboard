import React, { useState } from 'react'
import ReactDOM from 'react-dom'
import styles from './ScheduleCallModal.module.css'

const ScheduleCallModal = ({ isOpen, onClose }) => {
    const [step, setStep] = useState('form')
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        eventType: 'private',
        message: ''
    })

    if (!isOpen) return null

    const handleChange = (e) => {
        const { name, value } = e.target
        setFormData(prev => ({ ...prev, [name]: value }))
    }

    const handleSubmit = (e) => {
        e.preventDefault()
        // Here you would typically send the data to a backend
        console.log('Form submitted:', formData)
        setStep('success')
    }

    const handleClose = () => {
        setStep('form')
        setFormData({
            name: '',
            email: '',
            phone: '',
            eventType: 'private',
            message: ''
        })
        onClose()
    }

    return ReactDOM.createPortal(
        <div className={styles.overlay} onClick={handleClose}>
            <div className={styles.modal} onClick={e => e.stopPropagation()}>
                <div className={styles.header}>
                    <h3>{step === 'form' ? 'Schedule a Call' : 'Request Sent'}</h3>
                    <button className={styles.closeBtn} onClick={handleClose}>
                        <i className="lni lni-close"></i>
                    </button>
                </div>

                <div className={styles.body}>
                    {step === 'form' ? (
                        <form onSubmit={handleSubmit}>
                            <div className={styles.formGroup}>
                                <label className={styles.label} htmlFor="name">Name</label>
                                <input
                                    type="text"
                                    id="name"
                                    name="name"
                                    className={styles.input}
                                    value={formData.name}
                                    onChange={handleChange}
                                    required
                                    placeholder="Your Name"
                                />
                            </div>
                            <div className={styles.formGroup}>
                                <label className={styles.label} htmlFor="email">Email</label>
                                <input
                                    type="email"
                                    id="email"
                                    name="email"
                                    className={styles.input}
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                    placeholder="your@email.com"
                                />
                            </div>
                            <div className={styles.formGroup}>
                                <label className={styles.label} htmlFor="phone">Phone Number</label>
                                <input
                                    type="tel"
                                    id="phone"
                                    name="phone"
                                    className={styles.input}
                                    value={formData.phone}
                                    onChange={handleChange}
                                    required
                                    placeholder="+91 98765 43210"
                                />
                            </div>
                            <div className={styles.formGroup}>
                                <label className={styles.label} htmlFor="eventType">Event Type</label>
                                <select
                                    id="eventType"
                                    name="eventType"
                                    className={styles.select}
                                    value={formData.eventType}
                                    onChange={handleChange}
                                >
                                    <option value="private">Private Event</option>
                                    <option value="ticketed">Ticketed Event</option>
                                    <option value="corporate">Corporate Event</option>
                                    <option value="wedding">Wedding</option>
                                    <option value="other">Other</option>
                                </select>
                            </div>
                            <div className={styles.formGroup}>
                                <label className={styles.label} htmlFor="message">Message (Optional)</label>
                                <textarea
                                    id="message"
                                    name="message"
                                    className={styles.textarea}
                                    value={formData.message}
                                    onChange={handleChange}
                                    placeholder="Tell us a bit about your event..."
                                ></textarea>
                            </div>
                            <button type="submit" className={styles.submitBtn}>
                                Submit Request
                            </button>
                        </form>
                    ) : (
                        <div className={styles.successState}>
                            <i className={`lni lni-checkmark-circle ${styles.successIcon}`}></i>
                            <h4 className={styles.successTitle}>Thank You!</h4>
                            <p className={styles.successMessage}>
                                Thank you for your enquiry. We have received your details and our team will get back to you soon.
                            </p>
                            <button className={styles.submitBtn} onClick={handleClose}>
                                Close
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>,
        document.body
    )
}

export default ScheduleCallModal

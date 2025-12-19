import React, { useState, useEffect } from 'react'
import styles from './LocationModal.module.css'

const LocationModal = ({ isOpen, onClose, onSelectLocation }) => {
    const [searchTerm, setSearchTerm] = useState('')
    const [suggestions, setSuggestions] = useState([])
    const [isLoading, setIsLoading] = useState(false)

    const popularLocations = [
        "Kochi, Kerala",
        "Bangalore, Karnataka",
        "Mumbai, Maharashtra",
        "Thrissur, Kerala",
        "Kozhikode, Kerala",
        "Chennai, Tamil Nadu",
        "Delhi, NCR",
        "Hyderabad, Telangana"
    ]

    const pincodeMap = {
        "682001": "Kochi, Kerala",
        "560001": "Bangalore, Karnataka",
        "400001": "Mumbai, Maharashtra",
        "680001": "Thrissur, Kerala",
        "673001": "Kozhikode, Kerala",
        "600001": "Chennai, Tamil Nadu",
        "110001": "Delhi, NCR",
        "500001": "Hyderabad, Telangana"
    }

    // Reverse lookup: location name -> pincode
    const locationToPincodeMap = Object.entries(pincodeMap).reduce((acc, [pincode, location]) => {
        acc[location] = pincode
        return acc
    }, {})

    useEffect(() => {
        if (searchTerm) {
            // Check if search term looks like a pincode (6 digits)
            if (/^\d{6}$/.test(searchTerm)) {
                const city = pincodeMap[searchTerm] || `Area near ${searchTerm}`
                setSuggestions([{ pincode: searchTerm, location: city }])
            } else {
                const filtered = popularLocations
                    .filter(loc => loc.toLowerCase().includes(searchTerm.toLowerCase()))
                    .map(loc => ({ pincode: locationToPincodeMap[loc] || '', location: loc }))
                setSuggestions(filtered)
            }
        } else {
            setSuggestions(popularLocations.map(loc => ({ pincode: locationToPincodeMap[loc] || '', location: loc })))
        }
    }, [searchTerm])

    const handleCurrentLocation = () => {
        setIsLoading(true)
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    // Mock reverse geocoding - return default pincode for Kozhikode
                    setTimeout(() => {
                        const mockLocation = "Kozhikode, Kerala"
                        const mockPincode = locationToPincodeMap[mockLocation] || "673001"
                        onSelectLocation(mockPincode, mockLocation)
                        setIsLoading(false)
                        onClose()
                    }, 1000)
                },
                (error) => {
                    console.error("Error getting location:", error)
                    alert("Could not detect location. Please select manually.")
                    setIsLoading(false)
                }
            )
        } else {
            alert("Geolocation is not supported by this browser.")
            setIsLoading(false)
        }
    }

    const handleSelectSuggestion = (suggestion) => {
        // If user entered a pincode directly, use it; otherwise use the suggestion's pincode
        const pincode = /^\d{6}$/.test(searchTerm) ? searchTerm : suggestion.pincode
        onSelectLocation(pincode, suggestion.location)
        onClose()
    }

    if (!isOpen) return null

    return (
        <div className={styles.overlay} onClick={onClose}>
            <div className={styles.modal} onClick={e => e.stopPropagation()}>
                <div className={styles.header}>
                    <h3>Select Location</h3>
                    <button className={styles.closeBtn} onClick={onClose}>
                        <i className="lni lni-close"></i>
                    </button>
                </div>

                <div className={styles.searchSection}>
                    <div className={styles.inputWrapper}>
                        <i className="lni lni-search-alt"></i>
                        <input
                            type="text"
                            placeholder="Enter pincode (6 digits) or search location..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            className={styles.searchInput}
                            autoFocus
                        />
                    </div>
                    <button
                        className={styles.detectBtn}
                        onClick={handleCurrentLocation}
                        disabled={isLoading}
                    >
                        <i className="lni lni-target"></i>
                        {isLoading ? "Detecting..." : "Detect my location"}
                    </button>
                </div>

                <div className={styles.listSection}>
                    {suggestions.length > 0 ? (
                        <ul className={styles.locationList}>
                            {suggestions.map((suggestion, index) => (
                                <li key={index} onClick={() => handleSelectSuggestion(suggestion)}>
                                    <i className="lni lni-map-marker"></i>
                                    <div>
                                        <div>{suggestion.location}</div>
                                        {suggestion.pincode && (
                                            <div style={{ fontSize: '12px', opacity: 0.7, marginTop: '2px' }}>
                                                Pincode: {suggestion.pincode}
                                            </div>
                                        )}
                                    </div>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className={styles.noResult}>No locations found</p>
                    )}
                </div>
            </div>
        </div>
    )
}

export default LocationModal

const API_URL = import.meta.env.VITE_API_URL || '';
const LOGIN_API_URL = API_URL + 'user/login/';

// Debug: Log API URL (remove in production)
if (!import.meta.env.VITE_API_URL) {
    console.warn('VITE_API_URL is not set in environment variables');
}
const STATUS_API_URL = API_URL + 'user/status/';
const LOGOUT_API_URL = API_URL + 'user/logout/';
const REGISTER_API_URL = API_URL + 'user/register/';
const UPDATE_PROFILE_API_URL = API_URL + 'user/update-profile/';
const EVENTS_API_URL = API_URL + 'events/pincode-events/';
const EVENT_TYPES_API_URL = API_URL + 'events/type-list/';
const EVENT_BY_ID_API_URL = API_URL + 'events/event-details/';
const CALENDAR_EVENTS_API_URL = API_URL + 'events/events-by-month-year/';
const EVENTS_BY_DATE_API_URL = API_URL + 'events/events-by-date/';

export const fetchEvents = async (username, token, pincode) => {
    // Build request body so that pincode is OPTIONAL
    const body = { username, token };
    if (pincode) {
        body.pincode = pincode;
    }

    const res = await fetch(`${EVENTS_API_URL}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
    });
    
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        const errorMessage = data.message || data.errors || data.error || "Failed to fetch events";
        // Check for invalid token error
        const lowerError = errorMessage.toLowerCase();
        if (lowerError.includes('invalid token') || (res.status === 401 || res.status === 403)) {
            const error = new Error(errorMessage);
            error.isInvalidToken = true;
            throw error;
        }
        throw new Error(errorMessage);
    }
    return data;
};

export const fetchEventById = async (id, username, token) => {
    const res = await fetch(`${EVENT_BY_ID_API_URL}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ event_id: id, username, token }),
    });
    
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        const errorMessage = data.message || data.errors || data.error || "Failed to fetch event";
        // Check for invalid token error
        if (errorMessage.toLowerCase().includes('invalid token') || errorMessage.toLowerCase().includes('token') && (res.status === 401 || res.status === 403)) {
            const error = new Error(errorMessage);
            error.isInvalidToken = true;
            throw error;
        }
        throw new Error(errorMessage);
    }
    return data;
};

export const fetchEventTypes = async (username, token) => {
    const res = await fetch(`${EVENT_TYPES_API_URL}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, token }),
    });
    
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        const errorMessage = data.message || data.errors || data.error || "Failed to fetch event types";
        // Check for invalid token error
        if (errorMessage.toLowerCase().includes('invalid token') || errorMessage.toLowerCase().includes('token') && (res.status === 401 || res.status === 403)) {
            const error = new Error(errorMessage);
            error.isInvalidToken = true;
            throw error;
        }
        throw new Error(errorMessage);
    }
    return data;
};

export const login = async (username, password) => {
    if (!API_URL) {
        throw new Error('API URL is not configured. Please set VITE_API_URL environment variable.');
    }
    console.log('login API called with:', { username, LOGIN_API_URL })
    const res = await fetch(`${LOGIN_API_URL}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    
    console.log('login API response status:', res.status, res.statusText)
    const data = await res.json().catch(() => ({}));
    console.log('login API response data:', data)
    if (!res.ok) {
      throw new Error(data.message || data.errors || data.error || "Login failed");
    }
    return data;
};

export const checkUserStatus = async (username, token) => {
    const res = await fetch(`${STATUS_API_URL}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, token }),
    });
    
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        const errorMessage = data.message || data.errors || data.error || "Status check failed";
        // Check for invalid token error
        if (errorMessage.toLowerCase().includes('invalid token') || errorMessage.toLowerCase().includes('token') && (res.status === 401 || res.status === 403)) {
            const error = new Error(errorMessage);
            error.isInvalidToken = true;
            throw error;
        }
        throw new Error(errorMessage);
    }
    return data;
};

export const logout = async (username, token) => {
    const res = await fetch(`${LOGOUT_API_URL}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, token }),
    });
    
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        throw new Error(data.message || data.errors || data.error || "Logout failed");
    }
    return data;
};

export const fetchCalendarEvents = async (username, token, month, year) => {
    if (!API_URL) {
        throw new Error("API_URL is not defined in environment variables.");
    }
    
    const res = await fetch(`${CALENDAR_EVENTS_API_URL}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, username, month, year }),
    });
    
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        const errorMessage = data.message || data.errors || data.error || "Failed to fetch calendar events";
        // Check for invalid token error
        if (errorMessage.toLowerCase().includes('invalid token') || (res.status === 401 || res.status === 403)) {
            const error = new Error(errorMessage);
            error.isInvalidToken = true;
            throw error;
        }
        throw new Error(errorMessage);
    }
    return data;
};

export const fetchEventsByDate = async (username, token, date_of_event) => {
    if (!API_URL) {
        throw new Error("API_URL is not defined in environment variables.");
    }
    
    const res = await fetch(`${EVENTS_BY_DATE_API_URL}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, username, date_of_event }),
    });
    
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        const errorMessage = data.message || data.errors || data.error || "Failed to fetch events by date";
        // Check for invalid token error
        if (errorMessage.toLowerCase().includes('invalid token') || (res.status === 401 || res.status === 403)) {
            const error = new Error(errorMessage);
            error.isInvalidToken = true;
            throw error;
        }
        throw new Error(errorMessage);
    }
    return data;
};

export const register = async (first_name, last_name, email, phone_number, password, confirm_password) => {
    if (!API_URL) {
        throw new Error('API URL is not configured. Please set VITE_API_URL environment variable.');
    }
    
    const res = await fetch(`${REGISTER_API_URL}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            first_name,
            last_name,
            email,
            phone_number,
            password,
            confirm_password
        }),
    });
    
    const data = await res.json().catch(() => ({}));
    
    if (!res.ok) {
        // Handle field-specific validation errors
        if (data.errors && typeof data.errors === 'object') {
            // Format errors into a readable message
            const errorMessages = Object.entries(data.errors)
                .flatMap(([field, messages]) => 
                    Array.isArray(messages) ? messages.map(msg => `${field}: ${msg}`) : [`${field}: ${messages}`]
                );
            const error = new Error(errorMessages.join(', '));
            error.errors = data.errors; // Attach original errors object for detailed handling
            throw error;
        }
        
        // Handle general error messages
        const errorMessage = data.message || data.error || "Registration failed";
        throw new Error(errorMessage);
    }
    
    return data; // Returns { message, token } on success
};

export const updateProfile = async (username, token, first_name, last_name, email, phone_number, pincode, district, state, country, place, profile_photo) => {
    if (!API_URL) {
        throw new Error('API URL is not configured. Please set VITE_API_URL environment variable.');
    }
    
    // Create FormData for multipart/form-data (since profile_photo is a file)
    const formData = new FormData();
    formData.append('username', username);
    formData.append('token', token);
    formData.append('first_name', first_name);
    formData.append('last_name', last_name);
    formData.append('email', email);
    formData.append('phone_number', phone_number);
    formData.append('pincode', pincode);
    formData.append('district', district || '');
    formData.append('state', state || '');
    formData.append('country', country || '');
    formData.append('place', place || '');
    
    // Only append profile_photo if it's a File object (not a URL string)
    if (profile_photo && profile_photo instanceof File) {
        formData.append('profile_photo', profile_photo);
    }
    
    const res = await fetch(`${UPDATE_PROFILE_API_URL}`, {
        method: "POST",
        // Don't set Content-Type header - browser will set it with boundary for FormData
        body: formData,
    });
    
    const data = await res.json().catch(() => ({}));
    
    if (!res.ok) {
        // Check for invalid token error
        const errorMessage = data.message || data.errors || data.error || "Failed to update profile";
        const lowerError = errorMessage.toLowerCase();
        if (lowerError.includes('invalid token') || (res.status === 401 || res.status === 403)) {
            const error = new Error(errorMessage);
            error.isInvalidToken = true;
            throw error;
        }
        
        // Handle field-specific validation errors
        if (data.errors && typeof data.errors === 'object') {
            const errorMessages = Object.entries(data.errors)
                .flatMap(([field, messages]) => 
                    Array.isArray(messages) ? messages.map(msg => `${field}: ${msg}`) : [`${field}: ${messages}`]
                );
            const error = new Error(errorMessages.join(', '));
            error.errors = data.errors;
            throw error;
        }
        
        throw new Error(errorMessage);
    }
    
    return data; // Returns updated user data on success
};

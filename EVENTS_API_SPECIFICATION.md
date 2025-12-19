# Events API Specification

This document specifies the required JSON response format for the Events API endpoint that integrates with `Home.jsx` and other components in the event-dashboard frontend.

## API Endpoint

**Endpoint**: `POST /events/pincode-events/`

**Base URL**: Configured via `VITE_API_URL` environment variable (e.g., `http://0.0.0.0:8000/api/`)

**Full URL**: `${VITE_API_URL}events/pincode-events/`

### Request Format

```json
{
  "token": "user_authentication_token_string"
}
```

**Headers**:
- `Content-Type: application/json`

### Response Format

The API **MUST** return a **direct array** of event objects. Do not wrap the array in an object.

```json
[
  {
    "id": 1,
    "title": "Event Title",
    "date": "2025-01-22T00:00:00.000Z",
    "endDate": "2025-01-24T00:00:00.000Z",
    "dateString": "22 Jan - 24 Jan",
    "location": "Event Location",
    "image": "https://example.com/image.jpg",
    "category": "drama",
    "source": "official"
  }
]
```

## Field Specifications

### Required Fields

| Field | Type | Description | Notes |
|-------|------|-------------|-------|
| `id` | `number` | Unique event identifier | Used as React key and in routes (e.g., `/event/{id}`) |
| `title` | `string` | Event title | Displayed prominently in EventCard component |
| `image` | `string` | Image URL | Full URL to event image/thumbnail |
| `location` | `string` | Event location name | Displayed in EventCard (e.g., "Cultural Hall, Brookefield") |
| `category` | `string` | Event category identifier | **Critical**: Must match lowercase `event_type` from `/events/type-list/` API (see Category Mapping section below) |

### Recommended/Optional Fields

| Field | Type | Description | Notes |
|-------|------|-------------|-------|
| `date` | `string` (ISO 8601) | Event start date | Format: `"2025-01-22T00:00:00.000Z"`. Used for date calculations and filtering |
| `endDate` | `string` (ISO 8601) | Event end date | Format: `"2025-01-24T00:00:00.000Z"`. Used for date range calculations |
| `dateString` | `string` | Formatted date display string | Pre-formatted for display (e.g., "22 Jan - 24 Jan"). If missing, frontend will format from `date` field |
| `source` | `string` | Event source type | Either `"official"` or `"community"`. Controls badge display in EventCard |
| `description` | `string` | Event description | Used in EventDetails page |
| `address` | `string` | Full event address | Used in EventDetails page |
| `mapUrl` | `string` | Google Maps URL | Used for "View on Map" links in EventDetails |
| `embedUrl` | `string` | Google Maps embed URL | Used for embedded map in EventDetails |

## Category Mapping (Critical)

The `category` field in events **MUST** exactly match the lowercase version of the `event_type` returned by the `/events/type-list/` API endpoint.

### Category Mapping Rules

When the Event Types API returns:
```json
{
  "event_types": [
    {
      "id": 1,
      "event_type": "Drama",
      "event_type_icon": "..."
    },
    {
      "id": 2,
      "event_type": "Festivals",
      "event_type_icon": "..."
    },
    {
      "id": 3,
      "event_type": "Sport",
      "event_type_icon": "..."
    }
  ]
}
```

The Events API must return events with matching lowercase categories:
- Event Type: `"Drama"` → Event Category: `"drama"`
- Event Type: `"Festivals"` → Event Category: `"festivals"`
- Event Type: `"Sport"` → Event Category: `"sport"`

**Why this matters**: The `CategoryFilter` component uses `event_type.toLowerCase()` as the `categoryId`, and `Home.jsx` filters events using:
```javascript
events.filter(event => event.category === activeCategory)
```

If the categories don't match exactly, filtering will not work.

## Complete Example Response

```json
[
  {
    "id": 1,
    "title": "The Homecoming Tour | Sid Sriram Live",
    "date": "2025-01-22T00:00:00.000Z",
    "endDate": "2025-01-24T00:00:00.000Z",
    "dateString": "22 Jan - 24 Jan",
    "location": "Cultural Hall, Brookefield",
    "image": "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=800&q=80",
    "category": "drama",
    "source": "official",
    "description": "Experience an unforgettable musical journey with Sid Sriram's homecoming tour.",
    "address": "Brookefield, Kochi, Kerala",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Brookefield+Kochi",
    "embedUrl": "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3912.9824385562474!2d76.95741631530644!3d11.007993592150956!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ba859014acf6f77%3A0xcb0dbce5ff16adf5!2sBrookefields%20Banquet%20Halls!5e0!3m2!1sen!2sin!4v1234567890123!5m2!1sen!2sin"
  },
  {
    "id": 2,
    "title": "Tech Conference 2024",
    "date": "2025-06-10T00:00:00.000Z",
    "endDate": "2025-06-12T00:00:00.000Z",
    "dateString": "10 Jun - 12 Jun",
    "location": "Convention Center",
    "image": "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=800&q=80",
    "category": "sport",
    "source": "community",
    "description": "Join us for the biggest tech conference of the year.",
    "address": "Convention Center, Main Street",
    "mapUrl": "https://www.google.com/maps/search/?api=1&query=Convention+Center",
    "embedUrl": "https://www.google.com/maps/embed?pb=..."
  },
  {
    "id": 3,
    "title": "Food Carnival",
    "date": "2025-08-15T00:00:00.000Z",
    "endDate": "2025-08-16T00:00:00.000Z",
    "dateString": "15 Aug - 16 Aug",
    "location": "City Park, Kerala",
    "image": "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80",
    "category": "festivals",
    "source": "official"
  }
]
```

## Empty Response

If no events are found, return an empty array:

```json
[]
```

**Do NOT return**:
- `null`
- `{}`
- `{ "events": [] }`
- `{ "data": [] }`

The frontend expects a direct array.

## Error Response Format

If the request fails, return a JSON object with error information:

```json
{
  "error": "Error message here",
  "message": "Detailed error message",
  "errors": "Additional error details"
}
```

**HTTP Status Codes**:
- `200` - Success (with array of events)
- `400` - Bad Request (invalid token or parameters)
- `401` - Unauthorized (invalid or expired token)
- `500` - Internal Server Error

## Important Implementation Notes

### 1. Response Must Be a Direct Array

The `Home.jsx` component expects `fetchEvents()` to return an array directly:

```javascript
const data = await fetchEvents(token)
setEvents(data)  // Expects data to be an array
```

**Correct**:
```json
[{...}, {...}]
```

**Incorrect** (will cause errors):
```json
{ "events": [{...}, {...}] }
{ "data": [{...}, {...}] }
{ "results": [{...}, {...}] }
```

### 2. Category Matching is Critical

The category field must match the lowercase version of the event_type for filtering to work:

- ✅ Event Type: "Drama" → Event Category: "drama"
- ❌ Event Type: "Drama" → Event Category: "Drama" (wrong case)
- ❌ Event Type: "Drama" → Event Category: "music" (wrong value)

### 3. Date Format

Dates should be in ISO 8601 format:
- ✅ `"2025-01-22T00:00:00.000Z"`
- ✅ `"2025-01-22T10:30:00Z"`
- ❌ `"2025-01-22"` (missing time)
- ❌ `"01/22/2025"` (wrong format)

The frontend will convert ISO strings to Date objects when needed.

### 4. Image URLs

Image URLs must be:
- Full URLs (including protocol: `https://...`)
- Accessible from the browser (CORS enabled if on different domain)
- Valid image formats (jpg, png, webp, etc.)

## Frontend Integration Points

This API is used by the following components:

1. **Home.jsx** - Main events listing with category filtering
2. **UpcomingEvents.jsx** - Filters events by date
3. **EventsNearYou.jsx** - Filters events by location
4. **Calendar.jsx** - Groups events by date
5. **EventDetails.jsx** - Finds specific event by ID
6. **Header.jsx** - Search functionality

All these components expect the same array format.

## Testing Checklist

When implementing the backend, verify:

- [ ] Response is a direct array (not wrapped in object)
- [ ] All required fields are present: `id`, `title`, `image`, `location`, `category`
- [ ] `category` values match lowercase `event_type` from type-list API
- [ ] Empty results return `[]` (empty array)
- [ ] Error responses include appropriate status codes
- [ ] Date fields are in ISO 8601 format
- [ ] Image URLs are accessible and valid

## Related API Endpoints

- **Event Types**: `POST /events/type-list/` - Returns available event categories
- **Event Details**: `POST /events/event-details/{id}` - Returns single event by ID

For consistency, these endpoints should follow similar response patterns.

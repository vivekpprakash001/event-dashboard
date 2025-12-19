import React from 'react'
import { Routes, Route, Outlet, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import Calendar from './pages/Calendar'
import Profile from './pages/Profile'
import EventDetails from './pages/EventDetails'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Contribute from './pages/Contribute'
import MyBookings from './pages/MyBookings'
import MyFavorites from './pages/MyFavorites'
import Notifications from './pages/Notifications'
import Settings from './pages/Settings'
import ProtectedRoute from './components/ProtectedRoute'

import EventsNearYou from './pages/EventsNearYou'
import UpcomingEvents from './pages/UpcomingEvents'

import EditProfile from './pages/EditProfile'

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route element={
        <ProtectedRoute>
          <Layout>
            <Outlet />
          </Layout>
        </ProtectedRoute>
      }>
        <Route path="/home" element={<Home />} />
        <Route path="/events-near-you" element={<EventsNearYou />} />
        <Route path="/upcoming-events" element={<UpcomingEvents />} />
        <Route path="/calendar" element={<Calendar />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/profile/edit" element={<EditProfile />} />
        <Route path="/event/:id" element={<EventDetails />} />
        <Route path="/contribute" element={<Contribute />} />
        <Route path="/my-bookings" element={<MyBookings />} />
        <Route path="/my-favorites" element={<MyFavorites />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/settings" element={<Settings />} />
      </Route>
    </Routes>
  )
}

export default App

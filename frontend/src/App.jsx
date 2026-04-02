import React, { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import LandingPage from './components/LandingPage'
import Login from './components/Login'
import RegisterChoice from './components/RegisterChoice'
import TravelerRegister from './components/TravelerRegister'
import RiderRegister from './components/RiderRegister'
import Dashboard from './components/Dashboard'
import PrivateRoute from './components/PrivateRoute'
import './styles/global.css'

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [currentUser, setCurrentUser] = useState(null)

  useEffect(() => {
    // Check localStorage for existing user session
    const storedUser = localStorage.getItem('wheelpool_user')
    const storedAuth = localStorage.getItem('wheelpool_auth')
    
    if (storedUser && storedAuth === 'true') {
      setCurrentUser(JSON.parse(storedUser))
      setIsAuthenticated(true)
    }
  }, [])

  const handleLogin = (user) => {
    setCurrentUser(user)
    setIsAuthenticated(true)
    localStorage.setItem('wheelpool_user', JSON.stringify(user))
    localStorage.setItem('wheelpool_auth', 'true')
  }

  const handleLogout = () => {
    setCurrentUser(null)
    setIsAuthenticated(false)
    localStorage.removeItem('wheelpool_user')
    localStorage.removeItem('wheelpool_auth')
  }

  return (
    <Router>
      <div className="app">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login onLogin={handleLogin} />} />
          <Route path="/register-choice" element={<RegisterChoice />} />
          <Route path="/register/traveler" element={<TravelerRegister onRegister={handleLogin} />} />
          <Route path="/register/rider" element={<RiderRegister onRegister={handleLogin} />} />
          <Route 
            path="/dashboard" 
            element={
              <PrivateRoute isAuthenticated={isAuthenticated}>
                <Dashboard user={currentUser} onLogout={handleLogout} />
              </PrivateRoute>
            } 
          />
        </Routes>
      </div>
    </Router>
  )
}

export default App
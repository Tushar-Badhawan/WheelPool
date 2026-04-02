import React from 'react'
import { useNavigate } from 'react-router-dom'
import '../styles/RegisterChoice.css'

export default function RegisterChoice() {
  const navigate = useNavigate()

  const handleTravelerClick = () => {
    navigate('/register/traveler')
  }

  const handleRiderClick = () => {
    navigate('/register/rider')
  }

  return (
    <div className="choice-container">
      <div className="choice-card">
        <div className="choice-header">
          <div className="choice-logo">
            <span className="choice-logo-dot" />
            WheelPool
          </div>
          <h1>Join WheelPool</h1>
          <p>Choose how you want to use the platform</p>
        </div>

        <div className="choice-options">
          {/* Traveler Option */}
          <div 
            className="choice-option traveler"
            onClick={handleTravelerClick}
          >
            <div className="choice-icon">🚶</div>
            <h2>Traveler</h2>
            <p>I want to find rides and travel with fellow students</p>
            <ul className="choice-features">
              <li>✓ Browse available rides</li>
              <li>✓ Request to join rides</li>
              <li>✓ Split costs with riders</li>
              <li>✓ Rate your experience</li>
            </ul>
            <button className="choice-btn traveler-btn">
              Register as Traveler
            </button>
          </div>

          {/* Rider Option */}
          <div 
            className="choice-option rider"
            onClick={handleRiderClick}
          >
            <div className="choice-icon">🚗</div>
            <h2>Rider</h2>
            <p>I want to offer rides and earn money from fellow students</p>
            <ul className="choice-features">
              <li>✓ Post your rides</li>
              <li>✓ Set your own schedule</li>
              <li>✓ Earn money from rides</li>
              <li>✓ Build your reputation</li>
            </ul>
            <button className="choice-btn rider-btn">
              Register as Rider
            </button>
          </div>
        </div>

        <div className="choice-footer">
          <p>Already have an account? <span onClick={() => navigate('/login')}>Sign in</span></p>
          <p className="back-link" onClick={() => navigate('/')}>← Back to home</p>
        </div>
      </div>
    </div>
  )
}
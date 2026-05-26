import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getActiveRides, getMyRides, createRide, requestRide, getRideById, acceptRequest, rejectRequest } from '../services/api'
import '../styles/Dashboard.css'

// Fixed locations
const FIXED_LOCATIONS = [
  { id: 1, name: "Kargi Chowk", lat: 30.3285, lng: 78.0325 },
  { id: 2, name: "Graphic Era Hill University", lat: 30.3292, lng: 78.0320 },
  { id: 3, name: "Race Course", lat: 30.3250, lng: 78.0400 },
  { id: 4, name: "Clock Tower", lat: 30.3270, lng: 78.0350 },
  { id: 5, name: "Clement Town", lat: 30.3170, lng: 78.0450 },
  { id: 6, name: "Ballupur Chowk", lat: 30.3350, lng: 78.0380 },
  { id: 7, name: "ISBT Dehradun", lat: 30.3450, lng: 78.0300 },
  { id: 8, name: "Railway Station", lat: 30.3150, lng: 78.0500 }
]

export default function Dashboard({ user, onLogout }) {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('available')
  const [rides, setRides] = useState([])
  const [userRides, setUserRides] = useState([])
  const [pendingRequests, setPendingRequests] = useState([])
  const [showPostRide, setShowPostRide] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchData()
  }, [activeTab])

  const fetchData = async () => {
    setLoading(true)
    setError('')
    
    try {
      if (activeTab === 'available') {
        const response = await getActiveRides()
        setRides(response.data)
      } 
      else if (activeTab === 'my-rides') {
        const response = await getMyRides()
        setUserRides(response.data)
      }
      else if (activeTab === 'requests' && user?.user_type === 'rider') {
        console.log('=== Fetching requests for rider ===');
        
        const myRidesResponse = await getMyRides()
        const riderRides = myRidesResponse.data
        console.log('My rides:', riderRides);
        
        if (riderRides.length === 0) {
          setPendingRequests([])
          setLoading(false)
          return
        }
        
        const allRequests = []
        
        for (const ride of riderRides) {
          try {
            const rideDetailsResponse = await getRideById(ride.id)
            const rideDetails = rideDetailsResponse.data
            
            console.log(`Ride ${ride.id} details:`, rideDetails);
            console.log(`Requests object:`, rideDetails.requests);
            
            if (rideDetails.requests) {
              let requestsArray = [];
              if (Array.isArray(rideDetails.requests)) {
                requestsArray = rideDetails.requests;
              } else {
                requestsArray = [rideDetails.requests];
              }
              
              const pendingReqs = requestsArray.filter(req => req.status === 'pending')
              console.log(`Found ${pendingReqs.length} pending requests`);
              
              pendingReqs.forEach(req => {
                allRequests.push({
                  id: req.userId,
                  userId: req.userId,
                  status: req.status,
                  createdAt: req.created_at,
                  rideId: ride.id,
                  rideFrom: ride.from_address,
                  rideTo: ride.to_address,
                  rideTime: ride.date_time
                })
              })
            }
          } catch (err) {
            console.error(`Error fetching ride ${ride.id}:`, err)
          }
        }
        
        console.log('All pending requests:', allRequests);
        setPendingRequests(allRequests)
      }
    } catch (error) {
      console.error('Failed to fetch data:', error)
      setError('Failed to load data. Please try again.')
      if (error.response?.status === 401) {
        onLogout()
        navigate('/login')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleJoinRide = async (rideId) => {
    try {
      await requestRide(rideId)
      alert('Request sent successfully! The driver will review your request.')
      const response = await getActiveRides()
      setRides(response.data)
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to send request'
      alert(errorMessage)
    }
  }

  const handleAcceptRequest = async (rideId, userId) => {
    try {
      await acceptRequest(rideId, userId)
      alert('Request accepted! Passenger added to ride.')
      fetchData()
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to accept request'
      alert(errorMessage)
    }
  }

  const handleRejectRequest = async (rideId, userId) => {
    try {
      await rejectRequest(rideId, userId)
      alert('Request rejected.')
      fetchData()
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to reject request'
      alert(errorMessage)
    }
  }

  const handleCreateRide = async (rideData) => {
    try {
      await createRide(rideData)
      alert('Ride posted successfully!')
      setShowPostRide(false)
      if (activeTab === 'my-rides') {
        fetchData()
      }
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to create ride'
      alert(errorMessage)
    }
  }

  const PostRideForm = () => {
    const [formData, setFormData] = useState({
      fromLocationId: '',
      toLocationId: '',
      dateTime: '',
      availableSeats: '',
      pricePerSeat: '',
      genderPreference: 'mixed'
    })
    const [posting, setPosting] = useState(false)

    const handleSubmit = async (e) => {
      e.preventDefault()
      setPosting(true)
      
      const fromLocation = FIXED_LOCATIONS.find(loc => loc.id === parseInt(formData.fromLocationId))
      const toLocation = FIXED_LOCATIONS.find(loc => loc.id === parseInt(formData.toLocationId))
      
      try {
        await handleCreateRide({
          fromAddress: fromLocation.name,
          fromLat: fromLocation.lat,
          fromLng: fromLocation.lng,
          toAddress: toLocation.name,
          toLat: toLocation.lat,
          toLng: toLocation.lng,
          dateTime: formData.dateTime,
          availableSeats: parseInt(formData.availableSeats),
          pricePerSeat: parseFloat(formData.pricePerSeat),
          genderPreference: formData.genderPreference
        })
      } finally {
        setPosting(false)
      }
    }

    return (
      <div className="modal-overlay" onClick={() => setShowPostRide(false)}>
        <div className="modal-content" onClick={(e) => e.stopPropagation()}>
          <h3>Post a New Ride</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>From Location</label>
              <select
                value={formData.fromLocationId}
                onChange={(e) => setFormData({...formData, fromLocationId: e.target.value})}
                required
              >
                <option value="">Select starting location</option>
                {FIXED_LOCATIONS.map(location => (
                  <option key={location.id} value={location.id}>
                    {location.name}
                  </option>
                ))}
              </select>
            </div>
            
            <div className="form-group">
              <label>To Location</label>
              <select
                value={formData.toLocationId}
                onChange={(e) => setFormData({...formData, toLocationId: e.target.value})}
                required
              >
                <option value="">Select destination</option>
                {FIXED_LOCATIONS.map(location => (
                  <option key={location.id} value={location.id}>
                    {location.name}
                  </option>
                ))}
              </select>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label>Date & Time</label>
                <input 
                  type="datetime-local" 
                  value={formData.dateTime}
                  onChange={(e) => setFormData({...formData, dateTime: e.target.value})}
                  required 
                />
              </div>
              <div className="form-group">
                <label>Available Seats</label>
                <input 
                  type="number" 
                  min="1" 
                  max="4" 
                  value={formData.availableSeats}
                  onChange={(e) => setFormData({...formData, availableSeats: e.target.value})}
                  required 
                />
              </div>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label>Price per Seat (₹)</label>
                <input 
                  type="number" 
                  placeholder="e.g., 50" 
                  value={formData.pricePerSeat}
                  onChange={(e) => setFormData({...formData, pricePerSeat: e.target.value})}
                  required 
                />
              </div>
              <div className="form-group">
                <label>Gender Preference</label>
                <select 
                  value={formData.genderPreference}
                  onChange={(e) => setFormData({...formData, genderPreference: e.target.value})}
                >
                  <option value="mixed">Mixed</option>
                  <option value="women-only">Women Only</option>
                </select>
              </div>
            </div>
            
            <div className="modal-buttons">
              <button type="button" className="btn-secondary" onClick={() => setShowPostRide(false)}>
                Cancel
              </button>
              <button type="submit" className="btn-primary" disabled={posting}>
                {posting ? 'Posting...' : 'Post Ride'}
              </button>
            </div>
          </form>
        </div>
      </div>
    )
  }

  const stats = {
    totalRides: user?.total_rides || 0,
    rating: user?.rating || 0
  }

  if (loading && (activeTab === 'available' || activeTab === 'my-rides')) {
    return (
      <div className="dashboard-container">
        <div className="loading-spinner">Loading...</div>
      </div>
    )
  }

  return (
    <div className="dashboard-container">
      <aside className="dashboard-sidebar">
        <div className="profile-card">
          <div className="profile-photo">
            {user?.driverPhoto ? (
              <img src={user.driverPhoto} alt={user.username} />
            ) : (
              <div className="profile-initial">
                {user?.username?.charAt(0).toUpperCase() || 'U'}
              </div>
            )}
          </div>
          <div className="profile-info">
            <h3>{user?.username || 'Student'}</h3>
            <p className="user-type">{user?.user_type === 'rider' ? '🚗 Rider' : '🎒 Traveler'}</p>
            <p className="user-email">{user?.email}</p>
            <p className="user-phone">{user?.phone}</p>
          </div>
          <button className="logout-btn" onClick={onLogout}>
            Logout
          </button>
        </div>

        <div className="stats-card">
          <h4>Quick Stats</h4>
          <div className="stat-item">
            <span className="stat-label">Total Rides</span>
            <span className="stat-value">{stats.totalRides}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Rating</span>
            <span className="stat-value">⭐ {stats.rating || 'New'}</span>
          </div>
        </div>
      </aside>

      <main className="dashboard-main">
        <div className="dashboard-header">
          <div>
            <h1>Welcome back, {user?.username?.split(' ')[0] || 'Student'}!</h1>
            <p>Find and share rides with your college community</p>
          </div>
          
          {user?.user_type === 'rider' && (
            <button className="post-ride-btn" onClick={() => setShowPostRide(true)}>
              + Post a Ride
            </button>
          )}
        </div>

        <div className="dashboard-tabs">
          <button 
            className={`tab ${activeTab === 'available' ? 'active' : ''}`}
            onClick={() => setActiveTab('available')}
          >
            Available Rides
          </button>
          <button 
            className={`tab ${activeTab === 'my-rides' ? 'active' : ''}`}
            onClick={() => setActiveTab('my-rides')}
          >
            My Rides
          </button>
          {user?.user_type === 'rider' && (
            <button 
              className={`tab ${activeTab === 'requests' ? 'active' : ''}`}
              onClick={() => setActiveTab('requests')}
            >
              Requests {pendingRequests.length > 0 && `(${pendingRequests.length})`}
            </button>
          )}
        </div>

        {activeTab === 'available' && (
          <div className="rides-list">
            {error && <div className="error-message">{error}</div>}
            {rides.length === 0 && !error ? (
              <div className="empty-state">
                <p>No active rides available at the moment.</p>
                {user?.user_type === 'rider' && (
                  <button className="post-ride-sm-btn" onClick={() => setShowPostRide(true)}>
                    + Post a Ride
                  </button>
                )}
              </div>
            ) : (
              rides.map(ride => (
                <div key={ride.id} className="ride-card">
                  <div className="ride-header">
                    <div className="driver-info">
                      <img src={ride.driver_photo || `https://ui-avatars.com/api/?name=${ride.username}&background=6366f1&color=fff`} alt={ride.username} className="driver-photo" />
                      <div>
                        <h4>{ride.username}</h4>
                        <span className={`gender-badge ${ride.gender_preference === 'women-only' ? 'women-only' : 'mixed'}`}>
                          {ride.gender_preference === 'women-only' ? '👩 Women Only' : '👥 Mixed'}
                        </span>
                      </div>
                    </div>
                    <div className="ride-price">₹{ride.price_per_seat}</div>
                  </div>
                  
                  <div className="ride-route">
                    <div className="route-point">
                      <span className="point-dot from"></span>
                      <span className="point-label">{ride.from_address}</span>
                    </div>
                    <div className="route-line"></div>
                    <div className="route-point">
                      <span className="point-dot to"></span>
                      <span className="point-label">{ride.to_address}</span>
                    </div>
                  </div>
                  
                  <div className="ride-details">
                    <span className="detail-item">⏰ {new Date(ride.date_time).toLocaleString()}</span>
                    <span className="detail-item">👥 {ride.available_seats} seats left</span>
                  </div>
                  
                  {user?.user_type === 'traveler' && ride.available_seats > 0 && (
                    <button className="join-ride-btn" onClick={() => handleJoinRide(ride.id)}>
                      Request to Join
                    </button>
                  )}
                  
                  {user?.user_type === 'rider' && ride.driver_id === user?.id && (
                    <div className="your-ride-badge">Your Ride</div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'my-rides' && (
          <div className="rides-list">
            {userRides.length === 0 ? (
              <div className="empty-state">
                <p>No rides yet.</p>
                {user?.user_type === 'rider' && (
                  <button className="post-ride-sm-btn" onClick={() => setShowPostRide(true)}>
                    + Post Your First Ride
                  </button>
                )}
              </div>
            ) : (
              userRides.map(ride => (
                <div key={ride.id} className="ride-card my-ride">
                  <div className="ride-header">
                    <h4>{ride.from_address} → {ride.to_address}</h4>
                    <span className={`status-badge ${ride.status}`}>{ride.status}</span>
                  </div>
                  <div className="ride-details">
                    <span>⏰ {new Date(ride.date_time).toLocaleString()}</span>
                    <span>👥 {ride.available_seats} seats available</span>
                  </div>
                  {ride.status === 'active' && user?.user_type === 'rider' && (
                    <div className="ride-actions">
                      <button className="cancel-btn" onClick={() => alert('Cancel ride feature coming soon')}>
                        Cancel Ride
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'requests' && user?.user_type === 'rider' && (
          <div className="rides-list">
            {loading ? (
              <div className="loading-spinner">Loading requests...</div>
            ) : pendingRequests.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">📭</div>
                <p>No pending requests for your rides.</p>
                <p className="empty-subtext">When travelers request to join, they'll appear here.</p>
              </div>
            ) : (
              pendingRequests.map((request, index) => (
                <div key={index} className="request-card">
                  <div className="request-header">
                    <span className="request-badge">🕐 Pending Request</span>
                    <span className="request-time">
                      {new Date(request.createdAt || request.rideTime).toLocaleString()}
                    </span>
                  </div>
                  
                  <div className="request-route">
                    <div className="request-location">
                      <span className="location-icon">📍</span>
                      <div className="location-text">
                        <span className="location-label">FROM</span>
                        <span className="location-name">{request.rideFrom}</span>
                      </div>
                    </div>
                    <div className="route-arrow">→</div>
                    <div className="request-location">
                      <span className="location-icon">🏁</span>
                      <div className="location-text">
                        <span className="location-label">TO</span>
                        <span className="location-name">{request.rideTo}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="passenger-info">
                    <span className="passenger-icon">👤</span>
                    <span className="passenger-id">Passenger ID: {request.userId.substring(0, 12)}...</span>
                  </div>
                  
                  <div className="request-actions">
                    <button 
                      className="accept-request-btn"
                      onClick={() => handleAcceptRequest(request.rideId, request.userId)}
                    >
                      ✓ Accept Request
                    </button>
                    <button 
                      className="reject-request-btn"
                      onClick={() => handleRejectRequest(request.rideId, request.userId)}
                    >
                      ✗ Decline
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </main>

      {showPostRide && <PostRideForm />}
    </div>
  )
}
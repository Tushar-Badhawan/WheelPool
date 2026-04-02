const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const rideModel = require('../models/rideModel');
const rideRequestModel = require('../models/rideRequestModel');

// Create ride
router.post('/', auth, async (req, res) => {
  try {
    if (req.user.user_type !== 'rider') {
      return res.status(403).json({ error: 'Only riders can create rides' });
    }
    
    const ride = await rideModel.create({
      driverId: req.user.id,
      ...req.body
    });
    
    res.status(201).json(ride);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get active rides
router.get('/active', auth, async (req, res) => {
  try {
    const rides = await rideModel.findActiveRides();
    res.json(rides);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get ride by ID
router.get('/:rideId', auth, async (req, res) => {
  try {
    const ride = await rideModel.findById(req.params.rideId);
    if (!ride) {
      return res.status(404).json({ error: 'Ride not found' });
    }
    res.json(ride);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Debug endpoint - check ride details with requests
router.get('/debug/:rideId', auth, async (req, res) => {
  try {
    const rideId = req.params.rideId;
    console.log('Debug endpoint called for ride:', rideId);
    console.log('User:', req.user.id);
    
    // Direct SQL query to get ride with requests
    const query = `
      SELECT 
        r.*,
        u.username as driver_name,
        (
          SELECT COALESCE(
            json_agg(
              json_build_object(
                'id', rr.id,
                'userId', rr.user_id,
                'status', rr.status,
                'created_at', rr.created_at
              )
            ),
            '[]'::json
          )
          FROM ride_requests rr
          WHERE rr.ride_id = r.id
        ) as requests,
        (
          SELECT COALESCE(
            json_agg(
              json_build_object(
                'id', p.id,
                'username', p.username
              )
            ),
            '[]'::json
          )
          FROM ride_passengers rp
          JOIN users p ON rp.user_id = p.id
          WHERE rp.ride_id = r.id
        ) as passengers
      FROM rides r
      JOIN users u ON r.driver_id = u.id
      WHERE r.id = $1
      GROUP BY r.id, u.id
    `;
    
    const result = await req.db.query(query, [rideId]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Ride not found' });
    }
    
    console.log('Found ride:', result.rows[0].id);
    console.log('Requests count:', result.rows[0].requests ? result.rows[0].requests.length : 0);
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Debug endpoint error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Request to join ride
router.post('/:rideId/request', auth, async (req, res) => {
  try {
    if (req.user.user_type !== 'traveler') {
      return res.status(403).json({ error: 'Only travelers can request rides' });
    }
    
    const existing = await rideRequestModel.findByRideAndUser(req.params.rideId, req.user.id);
    if (existing) {
      return res.status(400).json({ error: 'Already requested this ride' });
    }
    
    const request = await rideRequestModel.create(req.params.rideId, req.user.id);
    res.status(201).json(request);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Accept request
router.put('/:rideId/requests/:userId/accept', auth, async (req, res) => {
  try {
    const ride = await rideModel.findById(req.params.rideId);
    if (!ride || ride.driver_id !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized' });
    }
    
    const request = await rideRequestModel.updateStatus(req.params.rideId, req.params.userId, 'accepted');
    res.json(request);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Reject request
router.put('/:rideId/requests/:userId/reject', auth, async (req, res) => {
  try {
    const ride = await rideModel.findById(req.params.rideId);
    if (!ride || ride.driver_id !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized' });
    }
    
    const request = await rideRequestModel.updateStatus(req.params.rideId, req.params.userId, 'rejected');
    res.json(request);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Cancel request
router.delete('/:rideId/request', auth, async (req, res) => {
  try {
    const request = await rideRequestModel.cancelRequest(req.params.rideId, req.user.id);
    if (!request) {
      return res.status(404).json({ error: 'Request not found' });
    }
    res.json({ message: 'Request cancelled' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get my rides
router.get('/my/rides', auth, async (req, res) => {
  try {
    let rides;
    if (req.user.user_type === 'rider') {
      rides = await rideModel.getDriverRides(req.user.id);
    } else {
      rides = await rideModel.getUserRides(req.user.id);
    }
    res.json(rides);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
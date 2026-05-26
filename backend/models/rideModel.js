const pool = require('../config/database');

class RideModel {
  async create(data) {
    const { driverId, fromAddress, fromLat=0, fromLng=0, toAddress, toLat=0, toLng=0, dateTime, availableSeats, pricePerSeat, genderPreference } = data;
    
    const query = `
      INSERT INTO rides (driver_id, from_address, from_lat, from_lng, to_address, to_lat, to_lng, date_time, available_seats, price_per_seat, gender_preference)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      RETURNING *
    `;
    
    const values = [driverId, fromAddress, fromLat, fromLng, toAddress, toLat, toLng, dateTime, availableSeats, pricePerSeat, genderPreference || 'mixed'];
    const result = await pool.query(query, values);
    return result.rows[0];
  }
  
  async findActiveRides() {
    const query = `
      SELECT r.*, u.username, u.rating as driver_rating
      FROM rides r
      JOIN users u ON r.driver_id = u.id
      WHERE r.status = 'active' AND r.date_time > NOW() AND r.available_seats > 0
      ORDER BY r.date_time ASC
      LIMIT 50
    `;
    const result = await pool.query(query);
    return result.rows;
  }
  
  async findById(rideId) {
    // First get the ride details
    const rideQuery = `
      SELECT 
        r.*,
        u.username as driver_username,
        u.rating as driver_rating,
        u.phone as driver_phone
      FROM rides r
      JOIN users u ON r.driver_id = u.id
      WHERE r.id = $1
    `;
    
    const rideResult = await pool.query(rideQuery, [rideId]);
    
    if (rideResult.rows.length === 0) {
      return null;
    }
    
    const ride = rideResult.rows[0];
    
    // Get requests separately
    const requestsQuery = `
      SELECT 
        user_id as "userId",
        status,
        created_at as "created_at"
      FROM ride_requests
      WHERE ride_id = $1
    `;
    const requestsResult = await pool.query(requestsQuery, [rideId]);
    ride.requests = requestsResult.rows;
    
    // Get passengers separately
    const passengersQuery = `
      SELECT 
        p.id,
        p.username,
        p.rating
      FROM ride_passengers rp
      JOIN users p ON rp.user_id = p.id
      WHERE rp.ride_id = $1
    `;
    const passengersResult = await pool.query(passengersQuery, [rideId]);
    ride.passengers = passengersResult.rows;
    
    return ride;
  }
  
  async updateStatus(rideId, status, driverId) {
    const query = `
      UPDATE rides 
      SET status = $2 
      WHERE id = $1 AND driver_id = $3
      RETURNING *
    `;
    const result = await pool.query(query, [rideId, status, driverId]);
    return result.rows[0];
  }
  
  async getDriverRides(driverId) {
    const query = 'SELECT * FROM rides WHERE driver_id = $1 ORDER BY date_time DESC';
    const result = await pool.query(query, [driverId]);
    return result.rows;
  }
  
  async getUserRides(userId) {
    const query = `
      SELECT r.*, u.username as driver_name
      FROM rides r
      JOIN users u ON r.driver_id = u.id
      WHERE r.id IN (
        SELECT ride_id FROM ride_passengers WHERE user_id = $1
        UNION
        SELECT ride_id FROM ride_requests WHERE user_id = $1
      )
      ORDER BY r.date_time DESC
    `;
    const result = await pool.query(query, [userId]);
    return result.rows;
  }
}

module.exports = new RideModel();
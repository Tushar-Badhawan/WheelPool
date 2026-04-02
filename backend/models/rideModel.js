const pool = require('../config/database');

class RideModel {
  async create(data) {
    const { driverId, fromAddress, fromLat, fromLng, toAddress, toLat, toLng, dateTime, availableSeats, pricePerSeat, genderPreference } = data;
    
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
    const query = `
      SELECT 
        r.*,
        u.username as driver_username,
        u.rating as driver_rating,
        u.phone as driver_phone,
        COALESCE(
          (
            SELECT json_agg(
              json_build_object(
                'userId', rr.user_id,
                'status', rr.status,
                'created_at', rr.created_at
              )
            )
            FROM ride_requests rr
            WHERE rr.ride_id = r.id
          ),
          '[]'::json
        ) as requests,
        COALESCE(
          (
            SELECT json_agg(
              json_build_object(
                'id', p.id,
                'username', p.username,
                'rating', p.rating
              )
            )
            FROM ride_passengers rp
            JOIN users p ON rp.user_id = p.id
            WHERE rp.ride_id = r.id
          ),
          '[]'::json
        ) as passengers
      FROM rides r
      JOIN users u ON r.driver_id = u.id
      WHERE r.id = $1
      GROUP BY r.id, u.id
    `;
    
    const result = await pool.query(query, [rideId]);
    if (result.rows.length === 0) {
      return null;
    }
    
    const ride = result.rows[0];
    if (!ride.requests) ride.requests = [];
    if (!ride.passengers) ride.passengers = [];
    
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
const pool = require('../config/database');

class RideRequestModel {
  async create(rideId, userId) {
    const query = `
      INSERT INTO ride_requests (ride_id, user_id)
      VALUES ($1, $2)
      RETURNING *
    `;
    const result = await pool.query(query, [rideId, userId]);
    return result.rows[0];
  }
  
  async updateStatus(rideId, userId, status) {
    const client = await pool.connect();
    
    try {
      await client.query('BEGIN');
      
      const updateQuery = `
        UPDATE ride_requests 
        SET status = $3 
        WHERE ride_id = $1 AND user_id = $2
        RETURNING *
      `;
      const updateResult = await client.query(updateQuery, [rideId, userId, status]);
      
      if (status === 'accepted') {
        await client.query(
          'INSERT INTO ride_passengers (ride_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
          [rideId, userId]
        );
        
        await client.query(
          'UPDATE rides SET available_seats = available_seats - 1 WHERE id = $1 AND available_seats > 0',
          [rideId]
        );
      }
      
      await client.query('COMMIT');
      return updateResult.rows[0];
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
  
  async findByRideAndUser(rideId, userId) {
    const query = 'SELECT * FROM ride_requests WHERE ride_id = $1 AND user_id = $2';
    const result = await pool.query(query, [rideId, userId]);
    return result.rows[0];
  }
  
  async cancelRequest(rideId, userId) {
    const query = `
      UPDATE ride_requests 
      SET status = 'rejected' 
      WHERE ride_id = $1 AND user_id = $2 AND status = 'pending'
      RETURNING *
    `;
    const result = await pool.query(query, [rideId, userId]);
    return result.rows[0];
  }
}

module.exports = new RideRequestModel();
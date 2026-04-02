const pool = require('../config/database');
const bcrypt = require('bcrypt');

class UserModel {
  async create(userData) {
    const { username, email, password, phone, gender, userType } = userData;
    const passwordHash = await bcrypt.hash(password, 10);
    
    const query = `
      INSERT INTO users (username, email, password_hash, phone, gender, user_type)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id, username, email, phone, gender, user_type, created_at
    `;
    
    const values = [username, email, passwordHash, phone, gender, userType];
    const result = await pool.query(query, values);
    return result.rows[0];
  }
  
  async findByEmail(email) {
    const query = 'SELECT * FROM users WHERE email = $1';
    const result = await pool.query(query, [email]);
    return result.rows[0];
  }
  
  async findByUsername(username) {
    const query = 'SELECT * FROM users WHERE username = $1';
    const result = await pool.query(query, [username]);
    return result.rows[0];
  }
  
  async findById(id) {
    const query = 'SELECT id, username, email, phone, gender, user_type, rating, total_rides, is_verified FROM users WHERE id = $1';
    const result = await pool.query(query, [id]);
    return result.rows[0];
  }
}

module.exports = new UserModel();
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');

router.put('/', auth, async (req, res) => {
  try {
    const { username, phone } = req.body;
    const pool = req.db;
    
    if (username || phone) {
      const query = `
        UPDATE users 
        SET username = COALESCE($2, username),
            phone = COALESCE($3, phone)
        WHERE id = $1
        RETURNING id, username, email, phone, gender, user_type
      `;
      const values = [req.user.id, username, phone];
      const result = await pool.query(query, values);
      req.user = result.rows[0];
    }
    
    res.json({ user: req.user });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
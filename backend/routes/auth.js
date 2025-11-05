const express = require('express');
const bcrypt = require('bcrypt');
const pool = require('../db'); // подключение к PostgreSQL
const router = express.Router();

// Регистрация
router.post('/register', async (req, res) => {
  const { email, password } = req.body;
  const hash = await bcrypt.hash(password, 10);

  try {
    const existing = await pool.query('SELECT id FROM users WHERE email=$1', [email]);
    if (existing.rows.length > 0) return res.status(400).json({ message: "Email already exists" });

    const newUser = await pool.query(
      'INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id',
      [email, hash]
    );
    res.json({ userId: newUser.rows[0].id });
  } catch (err) {
    console.error(err);
    res.sendStatus(500);
  }
});

// Логин
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const userRes = await pool.query('SELECT * FROM users WHERE email=$1', [email]);
    const user = userRes.rows[0];
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) return res.status(400).json({ message: 'Invalid credentials' });

    res.json({ userId: user.id });
  } catch (err) {
    console.error(err);
    res.sendStatus(500);
  }
});

module.exports = router;

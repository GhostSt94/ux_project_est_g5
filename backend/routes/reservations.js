const express = require('express');
const { getDb } = require('../db/database');
const auth = require('../middleware/auth');

const router = express.Router();

function generateQR(userId, mealId, date) {
  return `SM-${userId}-${mealId}-${date.replace(/-/g, '')}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
}

// GET /api/reservations
router.get('/', auth, (req, res) => {
  const db = getDb();
  try {
    const reservations = db.prepare(`
      SELECT r.*, m.name as meal_name, m.image_emoji, m.price, m.calories
      FROM reservations r
      JOIN meals m ON r.meal_id = m.id
      WHERE r.user_id = ?
      ORDER BY r.date DESC, r.time_slot DESC
    `).all(req.user.id);
    res.json(reservations);
  } finally {
    db.close();
  }
});

// POST /api/reservations
router.post('/', auth, (req, res) => {
  const { meal_id, date, time_slot } = req.body;
  if (!meal_id || !date || !time_slot)
    return res.status(400).json({ error: 'meal_id, date et time_slot requis' });

  const db = getDb();
  try {
    const meal = db.prepare('SELECT * FROM meals WHERE id = ? AND available = 1').get(meal_id);
    if (!meal) return res.status(404).json({ error: 'Repas non disponible' });

    const qr = generateQR(req.user.id, meal_id, date);
    const result = db.prepare(
      'INSERT INTO reservations (user_id, meal_id, date, time_slot, qr_code) VALUES (?, ?, ?, ?, ?)'
    ).run(req.user.id, meal_id, date, time_slot, qr);

    // Add to history
    db.prepare('INSERT INTO meal_history (user_id, meal_id) VALUES (?, ?)').run(req.user.id, meal_id);

    res.status(201).json({
      id: result.lastInsertRowid,
      meal_name: meal.name,
      date, time_slot,
      qr_code: qr,
      status: 'confirmed'
    });
  } finally {
    db.close();
  }
});

// DELETE /api/reservations/:id
router.delete('/:id', auth, (req, res) => {
  const db = getDb();
  try {
    const reservation = db.prepare('SELECT * FROM reservations WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
    if (!reservation) return res.status(404).json({ error: 'Réservation introuvable' });
    db.prepare('UPDATE reservations SET status = ? WHERE id = ?').run('cancelled', req.params.id);
    res.json({ message: 'Réservation annulée' });
  } finally {
    db.close();
  }
});

module.exports = router;

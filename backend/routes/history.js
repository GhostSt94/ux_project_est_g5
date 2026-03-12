const express = require('express');
const { getDb } = require('../db/database');
const auth = require('../middleware/auth');

const router = express.Router();

// GET /api/history
router.get('/', auth, (req, res) => {
  const db = getDb();
  try {
    const history = db.prepare(`
      SELECT mh.id, mh.consumed_at, mh.rating,
             m.name, m.category, m.calories, m.proteins, m.carbs, m.fats, m.image_emoji, m.price
      FROM meal_history mh
      JOIN meals m ON mh.meal_id = m.id
      WHERE mh.user_id = ?
      ORDER BY mh.consumed_at DESC
      LIMIT 50
    `).all(req.user.id);
    res.json(history);
  } finally {
    db.close();
  }
});

// GET /api/history/stats
router.get('/stats', auth, (req, res) => {
  const db = getDb();
  try {
    const total = db.prepare('SELECT COUNT(*) as count FROM meal_history WHERE user_id = ?').get(req.user.id);
    const avgCal = db.prepare(`
      SELECT AVG(m.calories) as avg_cal
      FROM meal_history mh JOIN meals m ON mh.meal_id = m.id
      WHERE mh.user_id = ?
    `).get(req.user.id);
    const favCat = db.prepare(`
      SELECT m.category, COUNT(*) as cnt
      FROM meal_history mh JOIN meals m ON mh.meal_id = m.id
      WHERE mh.user_id = ?
      GROUP BY m.category ORDER BY cnt DESC LIMIT 1
    `).get(req.user.id);
    res.json({
      total_meals: total.count,
      avg_calories: Math.round(avgCal.avg_cal || 0),
      favorite_category: favCat ? favCat.category : null
    });
  } finally {
    db.close();
  }
});

module.exports = router;

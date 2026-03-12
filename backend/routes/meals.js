const express = require('express');
const { getDb } = require('../db/database');
const auth = require('../middleware/auth');

const router = express.Router();

// GET /api/meals
router.get('/', (req, res) => {
  const { category, search } = req.query;
  const db = getDb();
  try {
    let query = 'SELECT * FROM meals WHERE available = 1';
    const params = [];
    if (category && category !== 'all') { query += ' AND category = ?'; params.push(category); }
    if (search) { query += ' AND name LIKE ?'; params.push(`%${search}%`); }
    const meals = db.prepare(query).all(...params);
    meals.forEach(m => { m.allergens = JSON.parse(m.allergens || '[]'); });
    res.json(meals);
  } finally {
    db.close();
  }
});

// GET /api/meals/:id
router.get('/:id', (req, res) => {
  const db = getDb();
  try {
    const meal = db.prepare('SELECT * FROM meals WHERE id = ?').get(req.params.id);
    if (!meal) return res.status(404).json({ error: 'Repas introuvable' });
    meal.allergens = JSON.parse(meal.allergens || '[]');
    res.json(meal);
  } finally {
    db.close();
  }
});

// GET /api/meals/suggestions (auth required)
router.get('/user/suggestions', auth, (req, res) => {
  const db = getDb();
  try {
    // Get user's most consumed categories
    const topCategories = db.prepare(`
      SELECT m.category, COUNT(*) as cnt
      FROM meal_history mh
      JOIN meals m ON mh.meal_id = m.id
      WHERE mh.user_id = ?
      GROUP BY m.category ORDER BY cnt DESC LIMIT 2
    `).all(req.user.id);

    let meals;
    if (topCategories.length > 0) {
      const cats = topCategories.map(c => c.category);
      const placeholders = cats.map(() => '?').join(',');
      // Suggest meals from preferred categories not recently eaten
      meals = db.prepare(`
        SELECT * FROM meals WHERE available = 1 AND category IN (${placeholders})
        AND id NOT IN (
          SELECT meal_id FROM meal_history WHERE user_id = ? ORDER BY consumed_at DESC LIMIT 5
        ) LIMIT 4
      `).all(...cats, req.user.id);
    }

    // Fallback: random selection
    if (!meals || meals.length < 4) {
      meals = db.prepare('SELECT * FROM meals WHERE available = 1 ORDER BY RANDOM() LIMIT 4').all();
    }

    meals.forEach(m => { m.allergens = JSON.parse(m.allergens || '[]'); });
    res.json(meals);
  } finally {
    db.close();
  }
});

module.exports = router;

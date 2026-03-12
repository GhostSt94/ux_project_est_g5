const express = require('express');
const { getDb } = require('../db/database');
const auth = require('../middleware/auth');

const router = express.Router();

// GET /api/profile
router.get('/', auth, (req, res) => {
  const db = getDb();
  try {
    const user = db.prepare('SELECT id, name, email, age, weight, goal, allergies, diet, created_at FROM users WHERE id = ?').get(req.user.id);
    if (!user) return res.status(404).json({ error: 'Utilisateur introuvable' });
    user.allergies = JSON.parse(user.allergies || '[]');
    res.json(user);
  } finally {
    db.close();
  }
});

// PUT /api/profile
router.put('/', auth, (req, res) => {
  const { name, age, weight, goal, allergies, diet } = req.body;
  const db = getDb();
  try {
    db.prepare(
      'UPDATE users SET name=?, age=?, weight=?, goal=?, allergies=?, diet=? WHERE id=?'
    ).run(name, age, weight, goal, JSON.stringify(allergies || []), diet, req.user.id);
    res.json({ message: 'Profil mis à jour' });
  } finally {
    db.close();
  }
});

module.exports = router;

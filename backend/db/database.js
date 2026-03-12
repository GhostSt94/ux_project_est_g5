const Database = require('better-sqlite3');
const path = require('path');

const DB_PATH = path.join(__dirname, 'smartmeal.db');

function getDb() {
  const db = new Database(DB_PATH);
  db.pragma('journal_mode = WAL');
  return db;
}

function initDb() {
  const db = getDb();

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      age INTEGER,
      weight REAL,
      goal TEXT DEFAULT 'balanced',
      allergies TEXT DEFAULT '[]',
      diet TEXT DEFAULT 'none',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS meals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT,
      price REAL NOT NULL,
      calories INTEGER,
      proteins REAL,
      carbs REAL,
      fats REAL,
      allergens TEXT DEFAULT '[]',
      available INTEGER DEFAULT 1,
      image_emoji TEXT DEFAULT '🍽️'
    );

    CREATE TABLE IF NOT EXISTS reservations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      meal_id INTEGER NOT NULL,
      date TEXT NOT NULL,
      time_slot TEXT NOT NULL,
      status TEXT DEFAULT 'confirmed',
      qr_code TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (meal_id) REFERENCES meals(id)
    );

    CREATE TABLE IF NOT EXISTS meal_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      meal_id INTEGER NOT NULL,
      consumed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      rating INTEGER,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (meal_id) REFERENCES meals(id)
    );
  `);

  // Seed meals if empty
  const count = db.prepare('SELECT COUNT(*) as c FROM meals').get();
  if (count.c === 0) {
    const insert = db.prepare(`
      INSERT INTO meals (name, category, description, price, calories, proteins, carbs, fats, allergens, image_emoji)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const meals = [
      ['Buddha Bowl Quinoa', 'healthy', 'Quinoa, légumes rôtis, avocat, sauce tahini', 9.50, 480, 18, 52, 22, '["gluten","sésame"]', '🥗'],
      ['Poulet Grillé & Riz Basmati', 'meal-prep', 'Poulet mariné, riz basmati, haricots verts', 8.90, 520, 42, 48, 10, '[]', '🍗'],
      ['Wrap Légumes Rôtis', 'veggie', 'Wrap blé complet, poivrons, courgettes, houmous', 7.50, 420, 14, 58, 14, '["gluten","sésame"]', '🌯'],
      ['Salade Niçoise', 'healthy', 'Thon, œufs, tomates, olives, anchois', 8.20, 350, 28, 18, 16, '["poisson","œuf"]', '🥙'],
      ['Pâtes Bolognaise', 'classic', 'Pâtes fraîches, sauce bolognaise maison', 8.00, 640, 32, 72, 18, '["gluten","lait"]', '🍝'],
      ['Smoothie Bowl Fruits', 'healthy', 'Açaï, banane, fruits rouges, granola', 6.50, 310, 8, 58, 8, '["gluten","fruits à coque"]', '🍓'],
      ['Burger Végétarien', 'veggie', 'Steak lentilles, cheddar végétal, brioche', 9.00, 560, 22, 65, 18, '["gluten","lait"]', '🍔'],
      ['Box Sushi Avocat', 'healthy', '8 pièces saumon-avocat, sauce soja', 11.00, 420, 24, 52, 12, '["poisson","soja","sésame"]', '🍱'],
      ['Tajine Poulet Citron', 'world', 'Poulet, citron confit, olives, semoule', 10.50, 580, 38, 55, 16, '["gluten"]', '🫕'],
      ['Crêpes Épinards Feta', 'classic', 'Crêpes blé, épinards sautés, feta, pignons', 7.80, 390, 16, 42, 18, '["gluten","lait","fruits à coque"]', '🥞'],
    ];
    meals.forEach(m => insert.run(...m));
  }

  db.close();
  console.log('✅ Database initialized');
}

module.exports = { getDb, initDb };

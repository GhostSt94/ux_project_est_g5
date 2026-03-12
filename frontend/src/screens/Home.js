import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import MealCard from '../components/MealCard';

export default function Home() {
  const { user } = useAuth();
  const [suggestions, setSuggestions] = useState([]);
  const [stats, setStats] = useState(null);
  const [nextResa, setNextResa] = useState(null);

  useEffect(() => {
    axios.get('/api/meals/user/suggestions').then(r => setSuggestions(r.data)).catch(() => {});
    axios.get('/api/history/stats').then(r => setStats(r.data)).catch(() => {});
    axios.get('/api/reservations').then(r => {
      const upcoming = r.data.filter(r => r.status === 'confirmed' && r.date >= new Date().toISOString().split('T')[0]);
      setNextResa(upcoming[0] || null);
    }).catch(() => {});
  }, []);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Bonjour' : hour < 18 ? 'Bon après-midi' : 'Bonsoir';

  return (
    <div className="page">
      {/* Hero */}
      <div className="card" style={{ marginBottom: '1.5rem', background: 'linear-gradient(135deg, #1a1a2e, #0f3460)', color: '#fff' }}>
        <h1 style={{ fontSize: '1.6rem', marginBottom: '0.5rem' }}>
          {greeting}, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p style={{ opacity: 0.8 }}>Que souhaitez-vous manger aujourd'hui ?</p>
        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem' }}>
          <Link to="/meals" className="btn btn-primary" style={{ flex: 'none' }}>🥗 Voir les repas</Link>
          <Link to="/reservations" className="btn btn-outline" style={{ flex: 'none', borderColor: '#fff', color: '#fff' }}>📅 Mes réservations</Link>
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">🍽️</div>
            <div className="stat-value">{stats.total_meals}</div>
            <div className="stat-label">Repas consommés</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🔥</div>
            <div className="stat-value">{stats.avg_calories}</div>
            <div className="stat-label">Kcal moyennes/repas</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">⭐</div>
            <div className="stat-value" style={{ fontSize: '1.1rem', textTransform: 'capitalize' }}>{stats.favorite_category || '—'}</div>
            <div className="stat-label">Catégorie préférée</div>
          </div>
        </div>
      )}

      {/* Next reservation */}
      {nextResa && (
        <div className="card" style={{ marginBottom: '1.5rem', borderLeft: '4px solid #2d7a4f' }}>
          <h2 style={{ marginBottom: '0.75rem', fontSize: '1.1rem' }}>📅 Prochaine réservation</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span style={{ fontSize: '2rem' }}>{nextResa.image_emoji}</span>
            <div>
              <strong>{nextResa.meal_name}</strong>
              <p style={{ color: '#6b7280', fontSize: '0.85rem' }}>
                {new Date(nextResa.date).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })} · {nextResa.time_slot}
              </p>
              <div className="qr-display" style={{ marginTop: '0.4rem', padding: '0.4rem 0.8rem', display: 'inline-block' }}>
                🔲 {nextResa.qr_code}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Suggestions */}
      {suggestions.length > 0 && (
        <>
          <h2 style={{ marginBottom: '1rem', fontSize: '1.2rem' }}>✨ Suggestions pour vous</h2>
          <div className="card-grid">
            {suggestions.map(m => <MealCard key={m.id} meal={m} isSuggested />)}
          </div>
          <div style={{ textAlign: 'center', marginTop: '1rem' }}>
            <Link to="/meals" className="btn btn-outline">Voir tous les repas →</Link>
          </div>
        </>
      )}
    </div>
  );
}

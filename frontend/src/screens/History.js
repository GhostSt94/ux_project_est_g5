import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function History() {
  const [history, setHistory] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([axios.get('/api/history'), axios.get('/api/history/stats')])
      .then(([h, s]) => { setHistory(h.data); setStats(s.data); })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">Chargement...</div>;

  return (
    <div className="page">
      <div className="page-header">
        <h1>📊 Historique des Repas</h1>
        <p>Suivez vos habitudes alimentaires</p>
      </div>

      {stats && (
        <div className="stats-grid" style={{ marginBottom: '2rem' }}>
          <div className="stat-card">
            <div className="stat-icon">🍽️</div>
            <div className="stat-value">{stats.total_meals}</div>
            <div className="stat-label">Repas au total</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🔥</div>
            <div className="stat-value">{stats.avg_calories}</div>
            <div className="stat-label">Kcal moyennes</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">⭐</div>
            <div className="stat-value" style={{ fontSize: '1rem', textTransform: 'capitalize' }}>
              {stats.favorite_category || '—'}
            </div>
            <div className="stat-label">Catégorie favorite</div>
          </div>
        </div>
      )}

      {history.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📊</div>
          <p>Aucun repas dans votre historique. Faites votre première réservation !</p>
        </div>
      ) : (
        <div className="history-list">
          {history.map(h => (
            <div key={h.id} className="history-item">
              <span className="h-emoji">{h.image_emoji}</span>
              <div className="h-info">
                <h4>{h.name}</h4>
                <p style={{ textTransform: 'capitalize' }}>{h.category} · 💪 {h.proteins}g prot. · 🌾 {h.carbs}g glucides</p>
              </div>
              <div className="h-meta">
                <div className="cal">🔥 {h.calories} kcal</div>
                <div className="date">{new Date(h.consumed_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}</div>
                <div style={{ fontSize: '0.82rem', color: '#2d7a4f', fontWeight: 600, marginTop: '0.2rem' }}>{Number(h.price).toFixed(2)} €</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

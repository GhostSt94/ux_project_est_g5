import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

export default function Reservations() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    axios.get('/api/reservations').then(r => setReservations(r.data)).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const cancel = async (id) => {
    if (!window.confirm('Annuler cette réservation ?')) return;
    await axios.delete(`/api/reservations/${id}`);
    load();
  };

  const today = new Date().toISOString().split('T')[0];
  const upcoming = reservations.filter(r => r.status === 'confirmed' && r.date >= today);
  const past = reservations.filter(r => r.status !== 'confirmed' || r.date < today);

  if (loading) return <div className="loading">Chargement...</div>;

  return (
    <div className="page">
      <div className="page-header">
        <h1>📅 Mes Réservations</h1>
        <p>{upcoming.length} réservation(s) à venir</p>
      </div>

      <h2 style={{ marginBottom: '1rem', fontSize: '1.1rem' }}>À venir</h2>
      {upcoming.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📅</div>
          <p>Aucune réservation à venir</p>
          <Link to="/meals" className="btn btn-primary">🥗 Réserver un repas</Link>
        </div>
      ) : (
        <div className="resa-list" style={{ marginBottom: '2rem' }}>
          {upcoming.map(r => (
            <div key={r.id} className="resa-card">
              <span className="resa-emoji">{r.image_emoji}</span>
              <div className="resa-info">
                <h3>{r.meal_name}</h3>
                <p>📆 {new Date(r.date).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })} · ⏰ {r.time_slot}</p>
                <p>💰 {Number(r.price).toFixed(2)} € · 🔥 {r.calories} kcal</p>
                <div className="qr-display" style={{ marginTop: '0.5rem', display: 'inline-block', padding: '0.3rem 0.8rem' }}>
                  🔲 {r.qr_code}
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', alignItems: 'flex-end' }}>
                <span className={`resa-status ${r.status}`}>{r.status === 'confirmed' ? '✅ Confirmé' : r.status}</span>
                <button className="btn btn-danger btn-sm" onClick={() => cancel(r.id)}>Annuler</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {past.length > 0 && (
        <>
          <h2 style={{ marginBottom: '1rem', fontSize: '1.1rem', color: '#6b7280' }}>Historique</h2>
          <div className="resa-list">
            {past.slice(0, 5).map(r => (
              <div key={r.id} className="resa-card" style={{ opacity: 0.65 }}>
                <span className="resa-emoji">{r.image_emoji}</span>
                <div className="resa-info">
                  <h3>{r.meal_name}</h3>
                  <p>📆 {new Date(r.date).toLocaleDateString('fr-FR')} · ⏰ {r.time_slot}</p>
                </div>
                <span className={`resa-status ${r.status}`}>
                  {r.status === 'cancelled' ? '❌ Annulé' : '✅ Passé'}
                </span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

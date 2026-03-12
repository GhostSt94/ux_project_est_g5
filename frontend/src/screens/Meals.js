import React, { useEffect, useState } from 'react';
import axios from 'axios';
import MealCard from '../components/MealCard';

const CATEGORIES = [
  { value: 'all', label: '🍽️ Tous' },
  { value: 'healthy', label: '🥗 Healthy' },
  { value: 'meal-prep', label: '🥡 Meal Prep' },
  { value: 'veggie', label: '🥦 Végétarien' },
  { value: 'classic', label: '🍝 Classique' },
  { value: 'world', label: '🌍 World' },
];

const TIME_SLOTS = ['11:30', '12:00', '12:30', '13:00', '13:30', '14:00', '19:00', '19:30', '20:00'];

export default function Meals() {
  const [meals, setMeals] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [resaForm, setResaForm] = useState({ date: '', time_slot: '12:00' });
  const [resaMsg, setResaMsg] = useState('');
  const [resaError, setResaError] = useState('');
  const [resaLoading, setResaLoading] = useState(false);

  useEffect(() => {
    axios.get('/api/meals').then(r => { setMeals(r.data); setFiltered(r.data); }).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    let list = meals;
    if (category !== 'all') list = list.filter(m => m.category === category);
    if (search) list = list.filter(m => m.name.toLowerCase().includes(search.toLowerCase()));
    setFiltered(list);
  }, [category, search, meals]);

  const openResa = (meal) => {
    setSelected(meal);
    setResaMsg(''); setResaError('');
    const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1);
    setResaForm({ date: tomorrow.toISOString().split('T')[0], time_slot: '12:00' });
  };

  const submitResa = async () => {
    if (!resaForm.date || !resaForm.time_slot) return;
    setResaLoading(true); setResaMsg(''); setResaError('');
    try {
      const { data } = await axios.post('/api/reservations', { meal_id: selected.id, ...resaForm });
      setResaMsg(`✅ Réservation confirmée ! Code de retrait : ${data.qr_code}`);
    } catch (e) {
      setResaError(e.response?.data?.error || 'Erreur lors de la réservation');
    } finally {
      setResaLoading(false);
    }
  };

  if (loading) return <div className="loading">Chargement des repas...</div>;

  return (
    <div className="page">
      <div className="page-header">
        <h1>🥗 Carte des Repas</h1>
        <p>{filtered.length} repas disponibles</p>
      </div>

      <div className="search-bar">
        <span className="search-icon">🔍</span>
        <input placeholder="Rechercher un repas..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <div className="filters">
        {CATEGORIES.map(c => (
          <button key={c.value} className={`filter-btn ${category === c.value ? 'active' : ''}`} onClick={() => setCategory(c.value)}>
            {c.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🍽️</div>
          <p>Aucun repas trouvé</p>
        </div>
      ) : (
        <div className="card-grid">
          {filtered.map(m => <MealCard key={m.id} meal={m} onReserve={openResa} />)}
        </div>
      )}

      {/* Reservation Modal */}
      {selected && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setSelected(null)}>
          <div className="modal">
            <h2>📅 Réserver {selected.image_emoji} {selected.name}</h2>
            {resaMsg ? (
              <>
                <div className="success-msg">{resaMsg.split('Code de retrait :')[0]}</div>
                <div className="qr-display">🔲 {resaMsg.split('Code de retrait : ')[1]}</div>
                <div className="modal-footer">
                  <button className="btn btn-primary" onClick={() => setSelected(null)}>Fermer</button>
                </div>
              </>
            ) : (
              <>
                {resaError && <div className="error-msg">{resaError}</div>}
                <div className="form-group" style={{ marginTop: '0.5rem' }}>
                  <label>Date de retrait</label>
                  <input type="date" value={resaForm.date}
                    min={new Date(Date.now() + 86400000).toISOString().split('T')[0]}
                    onChange={e => setResaForm(f => ({ ...f, date: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label>Créneau horaire</label>
                  <select value={resaForm.time_slot} onChange={e => setResaForm(f => ({ ...f, time_slot: e.target.value }))}>
                    {TIME_SLOTS.map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div style={{ background: '#f7f9fc', borderRadius: 8, padding: '0.75rem', fontSize: '0.88rem', color: '#6b7280' }}>
                  💰 Total : <strong style={{ color: '#2d7a4f' }}>{selected.price.toFixed(2)} €</strong> · 🔥 {selected.calories} kcal
                </div>
                <div className="modal-footer">
                  <button className="btn btn-secondary" onClick={() => setSelected(null)}>Annuler</button>
                  <button className="btn btn-primary" onClick={submitResa} disabled={resaLoading}>
                    {resaLoading ? 'Réservation...' : '✅ Confirmer'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

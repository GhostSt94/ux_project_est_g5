import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const GOALS = [
  { value: 'balanced', label: '⚖️ Équilibré' },
  { value: 'weight-loss', label: '📉 Perte de poids' },
  { value: 'muscle-gain', label: '💪 Prise de muscle' },
  { value: 'vegetarian', label: '🥦 Végétarien' },
];

export default function Profile() {
  const { user, logout } = useAuth();
  const [form, setForm] = useState({ name: '', age: '', weight: '', goal: 'balanced', diet: 'none', allergies: [] });
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [allergyInput, setAllergyInput] = useState('');

  useEffect(() => {
    axios.get('/api/profile').then(r => {
      const d = r.data;
      setForm({ name: d.name || '', age: d.age || '', weight: d.weight || '', goal: d.goal || 'balanced', diet: d.diet || 'none', allergies: d.allergies || [] });
    });
  }, []);

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const addAllergy = () => {
    if (allergyInput.trim() && !form.allergies.includes(allergyInput.trim())) {
      setForm(f => ({ ...f, allergies: [...f.allergies, allergyInput.trim()] }));
      setAllergyInput('');
    }
  };

  const removeAllergy = (a) => setForm(f => ({ ...f, allergies: f.allergies.filter(x => x !== a) }));

  const submit = async (e) => {
    e.preventDefault();
    setMsg(''); setError(''); setLoading(true);
    try {
      await axios.put('/api/profile', form);
      setMsg('✅ Profil mis à jour avec succès !');
    } catch {
      setError('Erreur lors de la mise à jour');
    } finally {
      setLoading(false);
    }
  };

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?';

  return (
    <div className="page">
      <div className="profile-header">
        <div className="profile-avatar">{initials}</div>
        <div>
          <h1 style={{ fontSize: '1.5rem' }}>{form.name}</h1>
          <p style={{ color: '#6b7280' }}>{user?.email}</p>
        </div>
      </div>

      <div className="card">
        <h2 style={{ marginBottom: '1.5rem', fontSize: '1.1rem' }}>Modifier mon profil</h2>
        {msg && <div className="success-msg">{msg}</div>}
        {error && <div className="error-msg">{error}</div>}
        <form onSubmit={submit}>
          <div className="form-group">
            <label>Nom complet</label>
            <input name="name" value={form.name} onChange={handle} />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Âge</label>
              <input name="age" type="number" value={form.age} onChange={handle} />
            </div>
            <div className="form-group">
              <label>Poids (kg)</label>
              <input name="weight" type="number" value={form.weight} onChange={handle} />
            </div>
          </div>
          <div className="form-group">
            <label>Objectif nutritionnel</label>
            <select name="goal" value={form.goal} onChange={handle}>
              {GOALS.map(g => <option key={g.value} value={g.value}>{g.label}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Régime alimentaire</label>
            <select name="diet" value={form.diet} onChange={handle}>
              <option value="none">Aucun</option>
              <option value="vegetarian">Végétarien</option>
              <option value="vegan">Végétalien</option>
              <option value="gluten-free">Sans gluten</option>
              <option value="halal">Halal</option>
            </select>
          </div>
          <div className="form-group">
            <label>Allergies</label>
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
              <input value={allergyInput} onChange={e => setAllergyInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addAllergy())}
                placeholder="ex: gluten, arachides..." style={{ flex: 1 }} />
              <button type="button" className="btn btn-secondary" onClick={addAllergy}>Ajouter</button>
            </div>
            <div className="allergen-list">
              {form.allergies.map(a => (
                <span key={a} className="allergen-tag" style={{ cursor: 'pointer' }} onClick={() => removeAllergy(a)}>
                  ⚠️ {a} ✕
                </span>
              ))}
            </div>
          </div>
          <button className="btn btn-primary" type="submit" disabled={loading} style={{ marginTop: '0.5rem' }}>
            {loading ? 'Sauvegarde...' : '💾 Enregistrer'}
          </button>
        </form>
      </div>

      <div className="card" style={{ marginTop: '1.25rem', borderLeft: '4px solid #e74c3c' }}>
        <h3 style={{ marginBottom: '0.75rem', color: '#e74c3c' }}>Zone de danger</h3>
        <p style={{ color: '#6b7280', fontSize: '0.9rem', marginBottom: '1rem' }}>Déconnecter votre session courante.</p>
        <button className="btn btn-danger btn-sm" onClick={logout}>🚪 Se déconnecter</button>
      </div>
    </div>
  );
}

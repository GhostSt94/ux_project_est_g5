import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const GOALS = [
  { value: 'balanced', label: '⚖️ Équilibré' },
  { value: 'weight-loss', label: '📉 Perte de poids' },
  { value: 'muscle-gain', label: '💪 Prise de muscle' },
  { value: 'vegetarian', label: '🥦 Végétarien' },
];

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', age: '', weight: '', goal: 'balanced', diet: 'none' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await register(form);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Erreur lors de l\'inscription');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <div className="emoji">🍽️</div>
          <h1>SmartMeal</h1>
          <p>Créez votre profil nutritionnel</p>
        </div>
        <h2>Inscription</h2>
        {error && <div className="error-msg">{error}</div>}
        <form onSubmit={submit}>
          <div className="form-group">
            <label>Nom complet</label>
            <input name="name" value={form.name} onChange={handle} placeholder="Fatima Zahra" required />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input name="email" type="email" value={form.email} onChange={handle} placeholder="vous@email.com" required />
          </div>
          <div className="form-group">
            <label>Mot de passe</label>
            <input name="password" type="password" value={form.password} onChange={handle} placeholder="••••••••" required minLength={6} />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Âge</label>
              <input name="age" type="number" value={form.age} onChange={handle} placeholder="25" min="10" max="100" />
            </div>
            <div className="form-group">
              <label>Poids (kg)</label>
              <input name="weight" type="number" value={form.weight} onChange={handle} placeholder="70" min="30" max="250" />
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
          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? 'Création...' : '🚀 Créer mon compte'}
          </button>
        </form>
        <div className="auth-link">
          Déjà un compte ? <Link to="/login">Se connecter</Link>
        </div>
      </div>
    </div>
  );
}

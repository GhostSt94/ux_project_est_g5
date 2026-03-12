import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };
  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?';

  return (
    <nav className="navbar">
      <NavLink to="/" className="navbar-brand">🍽️ SmartMeal</NavLink>
      <div className="navbar-links">
        <NavLink to="/" end>🏠 Accueil</NavLink>
        <NavLink to="/meals">🥗 Repas</NavLink>
        <NavLink to="/reservations">📅 Réservations</NavLink>
        <NavLink to="/history">📊 Historique</NavLink>
        <NavLink to="/profile">👤 Profil</NavLink>
      </div>
      <div className="navbar-user">
        <span>{user?.name}</span>
        <div className="avatar">{initials}</div>
        <button className="btn btn-secondary btn-sm" onClick={handleLogout}>Déconnexion</button>
      </div>
    </nav>
  );
}

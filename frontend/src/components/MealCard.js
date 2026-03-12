import React from 'react';

export default function MealCard({ meal, onReserve, isSuggested }) {
  return (
    <div className="meal-card">
      <div className="meal-emoji">{meal.image_emoji}</div>
      <div className="meal-body">
        {isSuggested && <div className="suggestion-label">✨ Recommandé pour vous</div>}
        <span className="meal-category">{meal.category}</span>
        <h3>{meal.name}</h3>
        <p className="meal-desc">{meal.description}</p>
        <div className="meal-macros">
          <span className="macro-badge cal">🔥 {meal.calories} kcal</span>
          <span className="macro-badge">💪 {meal.proteins}g prot.</span>
          <span className="macro-badge">🌾 {meal.carbs}g glucides</span>
          <span className="macro-badge">🫒 {meal.fats}g lipides</span>
        </div>
        {meal.allergens?.length > 0 && (
          <div className="allergen-list">
            {meal.allergens.map(a => <span key={a} className="allergen-tag">⚠️ {a}</span>)}
          </div>
        )}
        <div className="meal-footer" style={{ marginTop: '0.75rem' }}>
          <span className="meal-price">{meal.price.toFixed(2)} €</span>
          {onReserve && (
            <button className="btn btn-primary btn-sm" onClick={() => onReserve(meal)}>
              Réserver
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FaArrowRight, FaTimes } from 'react-icons/fa';
import { NEW_YEAR, isNewYearSeason } from '../data/newYear.js';
import './NewYearBanner.css';

const STORAGE_KEY = `new-year-${NEW_YEAR}-dismissed`;

function shouldShow() {
  if (!isNewYearSeason()) return false;
  try {
    return localStorage.getItem(STORAGE_KEY) !== '1';
  } catch {
    return true; // storage blocked
  }
}

export default function NewYearBanner() {
  const [visible, setVisible] = useState(shouldShow);
  if (!visible) return null;

  const dismiss = () => {
    setVisible(false);
    try { localStorage.setItem(STORAGE_KEY, '1'); } catch { /* storage blocked */ }
  };

  return (
    <aside className="ny" aria-label="New Year greeting">
      <p className="ny__text">
        <span aria-hidden="true">🎉 </span>
        <strong>Happy New Year {NEW_YEAR}!</strong>
        <span className="ny__more"> Wishing you a fresh start from all of us at Ancient Movers.</span>
      </p>
      <Link to="/contact" className="ny__link">
        Plan your move <FaArrowRight aria-hidden="true" />
      </Link>
      <button type="button" className="ny__close" onClick={dismiss} aria-label="Dismiss New Year greeting">
        <FaTimes aria-hidden="true" />
      </button>
    </aside>
  );
}

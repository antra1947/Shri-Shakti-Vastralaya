import React from 'react';
import { useLang } from '../../context/LanguageContext';
import './LanguageSwitcher.css';

export default function LanguageSwitcher() {
  const { lang, switchLang } = useLang();

  return (
    <div className="lang-switcher">
      <button
        className={`lang-btn ${lang === 'en' ? 'active' : ''}`}
        onClick={() => switchLang('en')}
        aria-label="Switch to English"
      >
        EN
      </button>
      <span className="lang-divider">|</span>
      <button
        className={`lang-btn ${lang === 'hi' ? 'active' : ''}`}
        onClick={() => switchLang('hi')}
        aria-label="हिंदी में बदलें"
      >
        हिं
      </button>
    </div>
  );
}

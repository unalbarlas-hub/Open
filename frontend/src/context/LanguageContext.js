import React, { createContext, useContext, useState } from 'react';
import { translations } from '../data/mock';

const LanguageContext = createContext();

export const languages = [
  { code: 'en', name: 'English', flag: '🇬🇧' },
  { code: 'tr', name: 'Türkçe', flag: '🇹🇷' },
  { code: 'ka', name: 'ქართული', flag: '🇬🇪' },
  { code: 'ru', name: 'Русский', flag: '🇷🇺' }
];

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState('en');

  const t = (key) => {
    return translations[language]?.[key] || translations['en']?.[key] || key;
  };

  const getLocalizedName = (obj, key = 'name') => {
    if (typeof obj === 'string') return obj;
    if (obj && typeof obj === 'object') {
      if (obj[language]) return obj[language];
      if (obj[key] && typeof obj[key] === 'object') {
        return obj[key][language] || obj[key]['en'] || '';
      }
      return obj['en'] || Object.values(obj)[0] || '';
    }
    return '';
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, getLocalizedName }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

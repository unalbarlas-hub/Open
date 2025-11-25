import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { X } from 'lucide-react';

const CookieBanner = () => {
  const { t } = useTranslation();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const cookieConsent = localStorage.getItem('cookieConsent');
    if (!cookieConsent) {
      setIsVisible(true);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem('cookieConsent', 'accepted');
    setIsVisible(false);
  };

  const handleClose = () => {
    localStorage.setItem('cookieConsent', 'rejected');
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div
      className="fixed inset-x-4 bottom-4 z-50 bg-white/95 backdrop-blur border shadow-[var(--shadow-md)] rounded-[var(--radius-lg)] p-4 flex items-center gap-4 max-w-3xl mx-auto"
      style={{ borderColor: '#E5EAF1' }}
      role="region"
      aria-label="cookie consent"
      data-testid="cookie-banner"
    >
      <p className="text-[color:var(--brand-body)] text-sm flex-1">
        {t('cookie.text')}
      </p>
      <div className="flex gap-2">
        <button
          className="px-3 py-2 rounded-md border text-[color:var(--brand-primary)] hover:bg-[#F0F6FF] transition-[background-color] duration-200 text-sm"
          onClick={handleClose}
          data-testid="cookie-close-button"
        >
          <X className="w-4 h-4" />
        </button>
        <button
          className="px-3 py-2 rounded-md bg-[color:var(--brand-accent)] text-white hover:brightness-110 transition-[filter] duration-200 text-sm font-medium"
          onClick={handleAccept}
          data-testid="cookie-accept-button"
        >
          {t('cookie.accept')}
        </button>
      </div>
    </div>
  );
};

export default CookieBanner;

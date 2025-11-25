import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AtlasLogoFull } from '../../utils/logo';
import { Menu, X, Globe } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';

const Header = () => {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { path: '/', label: t('nav.home') },
    { path: '/cozumler', label: t('nav.solutions') },
    { path: '/sektorler', label: t('nav.sectors') },
    { path: '/teknolojiler', label: t('nav.technologies') },
    { path: '/hakkimizda', label: t('nav.about') },
    { path: '/kariyer', label: t('nav.career') },
    { path: '/iletisim', label: t('nav.contact') },
  ];

  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
    localStorage.setItem('language', lng);
  };

  return (
    <header 
      className="sticky top-0 z-40 backdrop-blur supports-[backdrop-filter]:bg-white/70 bg-white/90 border-b"
      style={{ borderColor: '#E5EAF1' }}
    >
      <div className="max-w-7xl mx-auto h-[72px] flex items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2" data-testid="brand-logo">
          <AtlasLogoFull />
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-6">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`text-sm font-medium transition-colors duration-200 ${
                location.pathname === item.path
                  ? 'text-[color:var(--brand-accent)]'
                  : 'text-[color:var(--brand-body)] hover:text-[color:var(--brand-primary)]'
              }`}
              data-testid={`nav-link-${item.path.slice(1) || 'home'}`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Right Side: CTA + Language Switcher + Mobile Menu */}
        <div className="flex items-center gap-2">
          <Link
            to="/iletisim"
            className="hidden md:inline-flex items-center justify-center rounded-[var(--btn-radius)] bg-[color:var(--brand-accent)] px-4 py-2 text-white shadow-[var(--btn-shadow)] hover:brightness-110 transition-[filter] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--brand-accent)] text-sm font-medium"
            data-testid="primary-cta-button"
          >
            {t('nav.getQuote')}
          </Link>

          {/* Language Switcher */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                className="flex items-center gap-1 px-3 py-2 rounded-md hover:bg-gray-100 transition-colors"
                data-testid="language-switcher"
              >
                <Globe className="w-4 h-4" />
                <span className="text-sm font-medium uppercase">{i18n.language}</span>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onClick={() => changeLanguage('tr')}
                data-testid="lang-option-tr"
                className={i18n.language === 'tr' ? 'bg-gray-100' : ''}
              >
                Türkçe
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => changeLanguage('en')}
                data-testid="lang-option-en"
                className={i18n.language === 'en' ? 'bg-gray-100' : ''}
              >
                English
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Mobile Menu Toggle */}
          <button
            className="md:hidden p-2 rounded-md hover:bg-gray-100"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            data-testid="mobile-menu-toggle"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t" style={{ borderColor: '#E5EAF1' }}>
          <nav className="flex flex-col px-4 py-4 space-y-3">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`text-sm font-medium py-2 ${
                  location.pathname === item.path
                    ? 'text-[color:var(--brand-accent)]'
                    : 'text-[color:var(--brand-body)]'
                }`}
                onClick={() => setMobileMenuOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            <Link
              to="/iletisim"
              className="inline-flex items-center justify-center rounded-[var(--btn-radius)] bg-[color:var(--brand-accent)] px-4 py-2 text-white text-sm font-medium mt-2"
              onClick={() => setMobileMenuOpen(false)}
            >
              {t('nav.getQuote')}
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
};

export default Header;

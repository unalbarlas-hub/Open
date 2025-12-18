import React from 'react';
import { Facebook, Twitter, Instagram, Linkedin, Apple, Smartphone } from 'lucide-react';
import { footerLinks } from '../data/mock';
import { useLanguage } from '../context/LanguageContext';

const Footer = () => {
  const { t, getLocalizedName } = useLanguage();

  return (
    <footer className="bg-[#1D1D1D] text-white mt-16">
      {/* App download section */}
      <div className="bg-[#FF6B35] py-8">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="text-center md:text-left">
              <h3 className="text-2xl font-bold mb-2">{t('getTheApp')}</h3>
              <p className="text-white/80">{t('appSubtitle')}</p>
            </div>
            <div className="flex gap-4">
              <button className="flex items-center gap-3 bg-black px-5 py-3 rounded-xl hover:bg-gray-900 transition-colors">
                <Apple className="w-7 h-7" />
                <div className="text-left">
                  <div className="text-xs text-gray-400">Download on the</div>
                  <div className="font-semibold">App Store</div>
                </div>
              </button>
              <button className="flex items-center gap-3 bg-black px-5 py-3 rounded-xl hover:bg-gray-900 transition-colors">
                <Smartphone className="w-7 h-7" />
                <div className="text-left">
                  <div className="text-xs text-gray-400">Get it on</div>
                  <div className="font-semibold">Google Play</div>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main footer */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 bg-[#FF6B35] rounded-xl flex items-center justify-center">
                <span className="text-white text-lg">🍕</span>
              </div>
              <div>
                <span className="text-[#FF6B35] font-bold text-xl">Pizza</span>
                <span className="text-white font-bold text-xl">Mozza</span>
              </div>
            </div>
            <p className="text-gray-400 text-sm mb-6">
              Batumi, Georgia 🇬🇪
            </p>
            <div className="flex gap-3">
              <a href="#" className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-[#FF6B35] transition-colors">
                <Facebook className="w-5 h-5" />
              </a>
              <a href="#" className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-[#FF6B35] transition-colors">
                <Twitter className="w-5 h-5" />
              </a>
              <a href="#" className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-[#FF6B35] transition-colors">
                <Instagram className="w-5 h-5" />
              </a>
              <a href="#" className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-[#FF6B35] transition-colors">
                <Linkedin className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Company */}
          <div>
            <h4 className="font-semibold text-white mb-4">{t('company')}</h4>
            <ul className="space-y-3">
              {footerLinks.company.map((link, index) => (
                <li key={index}>
                  <a href={link.url} className="text-gray-400 hover:text-white text-sm transition-colors">
                    {getLocalizedName(link.name)}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Partner */}
          <div>
            <h4 className="font-semibold text-white mb-4">{t('workWithUs')}</h4>
            <ul className="space-y-3">
              {footerLinks.partner.map((link, index) => (
                <li key={index}>
                  <a href={link.url} className="text-gray-400 hover:text-white text-sm transition-colors">
                    {getLocalizedName(link.name)}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-semibold text-white mb-4">{t('usefulLinks')}</h4>
            <ul className="space-y-3">
              {footerLinks.links.map((link, index) => (
                <li key={index}>
                  <a href={link.url} className="text-gray-400 hover:text-white text-sm transition-colors">
                    {getLocalizedName(link.name)}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="border-t border-gray-800 mt-12 pt-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-gray-500 text-sm">
              {t('copyright')}
            </p>
            <div className="flex items-center gap-4">
              <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Visa_Inc._logo.svg/200px-Visa_Inc._logo.svg.png" alt="Visa" className="h-5 opacity-50 hover:opacity-100 transition-opacity" />
              <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/2/2a/Mastercard-logo.svg/200px-Mastercard-logo.svg.png" alt="Mastercard" className="h-8 opacity-50 hover:opacity-100 transition-opacity" />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

import { Button } from '@/components/ui/button';
import { LogOut, Menu, X, Bus } from 'lucide-react';
import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

export default function Layout({ children, user, onLogout, currentPlayer }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { path: '/dashboard', label: 'Panel', testId: 'nav-dashboard' },
    { path: '/company', label: 'Şirket', testId: 'nav-company' },
    { path: '/buses', label: 'Otobüsler', testId: 'nav-buses' },
    { path: '/routes', label: 'Rotalar', testId: 'nav-routes' },
    { path: '/tickets', label: 'Bilet Satış', testId: 'nav-tickets' },
  ];

  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <nav className="bg-card/50 backdrop-blur-lg border-b border-border sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center gap-2">
              <Bus className="w-6 h-6 text-primary" />
              <h2 className="text-xl font-bold text-white">Abilet</h2>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-4">
              {navItems.map((item) => (
                <Button
                  key={item.path}
                  variant={location.pathname === item.path ? 'default' : 'ghost'}
                  onClick={() => navigate(item.path)}
                  data-testid={item.testId}
                >
                  {item.label}
                </Button>
              ))}
              <Button variant="outline" onClick={onLogout} data-testid="logout-btn">
                <LogOut className="w-4 h-4 mr-2" />
                Çıkış
              </Button>
            </div>

            {/* Mobile Menu Button */}
            <div className="md:hidden flex items-center">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                data-testid="mobile-menu-btn"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </Button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-border" data-testid="mobile-menu">
            <div className="px-2 pt-2 pb-3 space-y-1">
              {navItems.map((item) => (
                <Button
                  key={item.path}
                  variant={location.pathname === item.path ? 'default' : 'ghost'}
                  className="w-full justify-start"
                  onClick={() => {
                    navigate(item.path);
                    setMobileMenuOpen(false);
                  }}
                  data-testid={`${item.testId}-mobile`}
                >
                  {item.label}
                </Button>
              ))}
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={onLogout}
                data-testid="logout-btn-mobile"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Çıkış
              </Button>
            </div>
          </div>
        )}
      </nav>

      {/* Main Content */}
      <main>{children}</main>
    </div>
  );
}
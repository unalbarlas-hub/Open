import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from '../api/axios';
import { Bus, Smartphone, Navigation, Building, CreditCard, Code, Car, ArrowRight, Users, MapPin, Calendar, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';

const iconMap = {
  Bus, Smartphone, Navigation, Building, CreditCard, Code, Car
};

const Home = () => {
  const { t } = useTranslation();
  const [solutions, setSolutions] = useState([]);
  const [sectors, setSectors] = useState([]);
  const [references, setReferences] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [solutionsRes, sectorsRes, referencesRes] = await Promise.all([
          axios.get('/api/solutions'),
          axios.get('/api/sectors'),
          axios.get('/api/references')
        ]);
        setSolutions(solutionsRes.data.slice(0, 9));
        setSectors(sectorsRes.data.slice(0, 6));
        setReferences(referencesRes.data);
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };
    fetchData();
  }, []);

  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--brand-bg)' }}>
      {/* Hero Section */}
      <section 
        className="relative overflow-hidden py-20 sm:py-28 lg:py-36" 
        style={{
          background: 'linear-gradient(180deg, #F4F7FB 0%, #F4F7FB 60%, rgba(0,180,255,0.08) 100%)'
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial="hidden"
              animate="visible"
              variants={fadeIn}
              transition={{ duration: 0.6 }}
            >
              <h1 
                className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6"
                style={{ color: 'var(--brand-heading)', letterSpacing: '-0.01em' }}
              >
                {t('hero.title')}
              </h1>
              <p className="text-lg sm:text-xl mb-8" style={{ color: 'var(--brand-body)', lineHeight: '1.6' }}>
                {t('hero.subtitle')}
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link to="/iletisim">
                  <Button
                    size="lg"
                    className="rounded-[var(--btn-radius)] bg-[color:var(--brand-accent)] text-white shadow-[var(--btn-shadow)] hover:brightness-110 transition-[filter]"
                    data-testid="hero-primary-cta-button"
                  >
                    {t('hero.cta1')}
                  </Button>
                </Link>
                <Link to="/cozumler">
                  <Button
                    size="lg"
                    variant="outline"
                    className="rounded-[var(--btn-radius)] border-[color:var(--brand-primary)] text-[color:var(--brand-primary)] hover:bg-[color:var(--brand-primary)] hover:text-white"
                  >
                    {t('hero.cta2')}
                  </Button>
                </Link>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative"
            >
              <img
                src="https://images.unsplash.com/photo-1708192548842-2d8babc7ddd3?crop=entropy&cs=srgb&fm=jpg&q=85"
                alt="Atlas Software"
                className="rounded-[var(--radius-lg)] shadow-[var(--shadow-lg)] w-full"
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Calendar, label: t('stats.years') },
              { icon: TrendingUp, label: t('stats.tickets') },
              { icon: Bus, label: t('stats.vehicles') },
              { icon: Users, label: t('stats.partners') }
            ].map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <motion.div
                  key={idx}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  variants={fadeIn}
                  transition={{ duration: 0.5, delay: idx * 0.1 }}
                  className="text-center"
                >
                  <div className="flex justify-center mb-3">
                    <div className="w-12 h-12 rounded-full bg-[color:var(--brand-accent)] bg-opacity-10 flex items-center justify-center">
                      <Icon className="w-6 h-6" style={{ color: 'var(--brand-accent)' }} />
                    </div>
                  </div>
                  <p className="text-sm font-medium" style={{ color: 'var(--brand-body)' }}>{stat.label}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Solutions Section */}
      <section className="py-12 sm:py-16 lg:py-24" style={{ backgroundColor: 'var(--brand-bg)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4" style={{ color: 'var(--brand-heading)' }}>
              {t('solutions.title')}
            </h2>
            <p className="text-lg" style={{ color: 'var(--brand-body)' }}>{t('solutions.subtitle')}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {solutions.map((solution, idx) => {
              const Icon = iconMap[solution.icon] || Code;
              return (
                <motion.div
                  key={solution.id}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  variants={fadeIn}
                  transition={{ duration: 0.5, delay: idx * 0.1 }}
                >
                  <Card 
                    className="group bg-white border rounded-[var(--radius-md)] p-6 hover:shadow-[var(--shadow-md)] hover:-translate-y-0.5 transition-[box-shadow,transform] duration-200 h-full"
                    data-testid="solution-card"
                  >
                    <CardHeader>
                      <div className="w-12 h-12 rounded-lg bg-[color:var(--brand-primary)] bg-opacity-10 flex items-center justify-center mb-4">
                        <Icon className="w-6 h-6" style={{ color: 'var(--brand-primary)' }} />
                      </div>
                      <CardTitle className="text-xl" style={{ color: 'var(--brand-heading)' }}>
                        {solution.title_tr}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <CardDescription className="text-sm mb-4" style={{ color: 'var(--brand-body)' }}>
                        {solution.description_tr}
                      </CardDescription>
                      <Link 
                        to={`/cozumler#${solution.slug}`}
                        className="inline-flex items-center gap-1 text-sm font-medium" 
                        style={{ color: 'var(--brand-accent)' }}
                      >
                        {t('solutions.learnMore')} <ArrowRight className="w-4 h-4" />
                      </Link>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Sectors Section */}
      <section className="py-12 sm:py-16 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4" style={{ color: 'var(--brand-heading)' }}>
              {t('sectors.title')}
            </h2>
            <p className="text-lg" style={{ color: 'var(--brand-body)' }}>{t('sectors.subtitle')}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sectors.map((sector, idx) => (
              <motion.div
                key={sector.id}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeIn}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
              >
                <Card className="hover:shadow-[var(--shadow-md)] hover:-translate-y-0.5 transition-[box-shadow,transform] duration-200 h-full">
                  <CardHeader>
                    <CardTitle className="text-lg" style={{ color: 'var(--brand-heading)' }}>
                      {sector.title_tr}
                    </CardTitle>
                    <CardDescription className="text-sm" style={{ color: 'var(--brand-body)' }}>
                      {sector.description_tr}
                    </CardDescription>
                  </CardHeader>
                </Card>
              </motion.div>
            ))}
          </div>
          <div className="text-center mt-8">
            <Link to="/sektorler">
              <Button variant="outline" size="lg">
                {t('common.readMore')}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Why Atlas Section */}
      <section className="py-12 sm:py-16 lg:py-24" style={{ backgroundColor: 'var(--brand-bg)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-12 text-center" style={{ color: 'var(--brand-heading)' }}>
            {t('whyAtlas.title')}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { title: t('whyAtlas.reason1Title'), text: t('whyAtlas.reason1Text') },
              { title: t('whyAtlas.reason2Title'), text: t('whyAtlas.reason2Text') },
              { title: t('whyAtlas.reason3Title'), text: t('whyAtlas.reason3Text') }
            ].map((reason, idx) => (
              <motion.div
                key={idx}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeIn}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
              >
                <Card className="h-full">
                  <CardHeader>
                    <CardTitle className="text-lg" style={{ color: 'var(--brand-heading)' }}>{reason.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm" style={{ color: 'var(--brand-body)' }}>{reason.text}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
          <div className="mt-8 text-center">
            <p className="text-lg italic" style={{ color: 'var(--brand-body)' }}>{t('whyAtlas.footer')}</p>
          </div>
        </div>
      </section>

      {/* References Section */}
      <section className="py-12 sm:py-16 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4" style={{ color: 'var(--brand-heading)' }}>
              {t('references.title')}
            </h2>
            <p className="text-lg" style={{ color: 'var(--brand-body)' }}>{t('references.subtitle')}</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {references.map((ref) => (
              <div key={ref.id} className="flex items-center justify-center p-4 bg-gray-50 rounded-lg">
                <p className="text-sm font-medium text-gray-500">{ref.name}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="py-12 sm:py-16 lg:py-24" style={{ backgroundColor: 'var(--brand-bg)' }}>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-6" style={{ color: 'var(--brand-heading)' }}>
            {t('about.title')}
          </h2>
          <p className="text-lg mb-6" style={{ color: 'var(--brand-body)', lineHeight: '1.6' }}>
            {t('about.text')}
          </p>
          <Link to="/hakkimizda">
            <Button variant="outline">{t('about.learnMore')}</Button>
          </Link>
        </div>
      </section>

      {/* CTA Section */}
      <section 
        className="py-16 sm:py-20"
        style={{
          background: 'linear-gradient(180deg, rgba(0,180,255,0.06) 0%, rgba(244,247,251,1) 100%)'
        }}
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4" style={{ color: 'var(--brand-heading)' }}>
            {t('cta.title')}
          </h2>
          <p className="text-lg mb-8" style={{ color: 'var(--brand-body)' }}>
            {t('cta.subtitle')}
          </p>
          <Link to="/iletisim">
            <Button 
              size="lg"
              className="rounded-[var(--btn-radius)] bg-[color:var(--brand-accent)] text-white shadow-[var(--btn-shadow)] hover:brightness-110"
            >
              {t('cta.button')}
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;

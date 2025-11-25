import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import axios from '../api/axios';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Briefcase, MapPin, Clock } from 'lucide-react';

const Career = () => {
  const { t, i18n } = useTranslation();
  const [careers, setCareers] = useState([]);

  useEffect(() => {
    axios.get('/api/careers').then(res => setCareers(res.data)).catch(console.error);
  }, []);

  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <div className="min-h-screen py-12 sm:py-16 lg:py-24" style={{ backgroundColor: 'var(--brand-bg)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl font-bold mb-4" style={{ color: 'var(--brand-heading)' }}>
            {t('careerPage.title')}
          </h1>
          <p className="text-lg mb-4" style={{ color: 'var(--brand-body)' }}>
            {t('careerPage.subtitle')}
          </p>
          <p className="text-base max-w-2xl mx-auto" style={{ color: 'var(--brand-body)' }}>
            {t('careerPage.intro')}
          </p>
        </div>

        {/* Culture */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeIn}
          transition={{ duration: 0.6 }}
          className="mb-12"
        >
          <Card className="bg-gradient-to-r from-blue-50 to-cyan-50">
            <CardContent className="py-8">
              <div className="text-center">
                <h2 className="text-2xl font-bold mb-3" style={{ color: 'var(--brand-heading)' }}>
                  {t('careerPage.culture')}
                </h2>
                <p style={{ color: 'var(--brand-body)' }}>
                  {t('careerPage.culture')}
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Open Positions */}
        <div>
          <h2 className="text-3xl font-bold mb-8 text-center" style={{ color: 'var(--brand-heading)' }}>
            {t('careerPage.openPositions')}
          </h2>

          {careers.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p style={{ color: 'var(--brand-body)' }}>{t('careerPage.noPositions')}</p>
                <p className="mt-4">
                  <a
                    href="mailto:kariyer@atlasyazilim.com.tr"
                    className="inline-flex items-center gap-2 text-[color:var(--brand-accent)] hover:underline"
                  >
                    {t('careerPage.sendCV')}
                  </a>
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-6">
              {careers.map((career, idx) => {
                const title = i18n.language === 'tr' ? career.title_tr : career.title_en;
                const description = i18n.language === 'tr' ? career.description_tr : career.description_en;

                return (
                  <motion.div
                    key={career.id}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                    variants={fadeIn}
                    transition={{ duration: 0.5, delay: idx * 0.1 }}
                  >
                    <Card>
                      <CardHeader>
                        <div className="flex justify-between items-start">
                          <div>
                            <CardTitle className="text-xl" style={{ color: 'var(--brand-heading)' }}>
                              {title}
                            </CardTitle>
                            <CardDescription className="mt-2">{career.department}</CardDescription>
                          </div>
                          <Button
                            className="bg-[color:var(--brand-accent)] hover:brightness-110"
                            data-testid="apply-now-button"
                            onClick={() => window.location.href = `mailto:${career.apply_email}?subject=Başvuru: ${title}`}
                          >
                            {t('careerPage.apply')}
                          </Button>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="mb-4" style={{ color: 'var(--brand-body)' }}>{description}</p>
                        <div className="flex flex-wrap gap-4 text-sm" style={{ color: 'var(--brand-body)' }}>
                          <div className="flex items-center gap-1">
                            <Briefcase className="w-4 h-4" />
                            <span>{career.employment_type}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <MapPin className="w-4 h-4" />
                            <span>{career.location}</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Career;

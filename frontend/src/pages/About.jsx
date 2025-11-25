import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Target, Eye, Heart, Lightbulb } from 'lucide-react';

const About = () => {
  const { t } = useTranslation();

  const values = [
    { icon: Heart, title: t('aboutPage.value1') },
    { icon: Target, title: t('aboutPage.value2') },
    { icon: Eye, title: t('aboutPage.value3') },
    { icon: Lightbulb, title: t('aboutPage.value4') }
  ];

  const timeline = [
    { year: '2007', event: 'Kuruluş' },
    { year: '2010', event: 'NetBus Platformu Lansmanı' },
    { year: '2015', event: 'Araç Takip Sistemi Entegrasyonu' },
    { year: '2020', event: 'A-Bilet Uygulaması Lansmanı' },
    { year: '2025', event: 'Bölgesel Liderlik' }
  ];

  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <div className="min-h-screen py-12 sm:py-16 lg:py-24" style={{ backgroundColor: 'var(--brand-bg)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl font-bold mb-4" style={{ color: 'var(--brand-heading)' }}>
            {t('aboutPage.title')}
          </h1>
          <p className="text-lg max-w-3xl mx-auto" style={{ color: 'var(--brand-body)', lineHeight: '1.6' }}>
            {t('about.text')}
          </p>
        </div>

        {/* Timeline */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeIn}
          transition={{ duration: 0.6 }}
          className="mb-16"
        >
          <h2 className="text-3xl font-bold mb-8 text-center" style={{ color: 'var(--brand-heading)' }}>
            {t('aboutPage.history')}
          </h2>
          <div className="relative">
            <div className="absolute left-1/2 transform -translate-x-1/2 h-full w-0.5 bg-[color:var(--brand-accent)] bg-opacity-30" />
            <div className="space-y-12">
              {timeline.map((item, idx) => (
                <motion.div
                  key={idx}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  variants={fadeIn}
                  transition={{ duration: 0.5, delay: idx * 0.1 }}
                  className={`flex items-center ${idx % 2 === 0 ? 'flex-row' : 'flex-row-reverse'}`}
                >
                  <div className={`w-1/2 ${idx % 2 === 0 ? 'pr-8 text-right' : 'pl-8'}`}>
                    <p className="text-2xl font-bold" style={{ color: 'var(--brand-accent)' }}>{item.year}</p>
                  </div>
                  <div className="relative z-10">
                    <div className="w-4 h-4 rounded-full" style={{ backgroundColor: 'var(--brand-accent)' }} />
                  </div>
                  <div className={`w-1/2 ${idx % 2 === 0 ? 'pl-8' : 'pr-8 text-right'}`}>
                    <p className="text-lg" style={{ color: 'var(--brand-body)' }}>{item.event}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Vision & Mission */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeIn}
            transition={{ duration: 0.6 }}
          >
            <Card className="h-full">
              <CardHeader>
                <CardTitle className="text-2xl" style={{ color: 'var(--brand-heading)' }}>
                  {t('aboutPage.vision')}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p style={{ color: 'var(--brand-body)', lineHeight: '1.6' }}>
                  {t('aboutPage.visionText')}
                </p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeIn}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <Card className="h-full">
              <CardHeader>
                <CardTitle className="text-2xl" style={{ color: 'var(--brand-heading)' }}>
                  {t('aboutPage.mission')}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p style={{ color: 'var(--brand-body)', lineHeight: '1.6' }}>
                  {t('aboutPage.missionText')}
                </p>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Values */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeIn}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-3xl font-bold mb-8 text-center" style={{ color: 'var(--brand-heading)' }}>
            {t('aboutPage.values')}
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {values.map((value, idx) => {
              const Icon = value.icon;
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
                  <div className="w-16 h-16 rounded-full bg-[color:var(--brand-accent)] bg-opacity-10 flex items-center justify-center mx-auto mb-4">
                    <Icon className="w-8 h-8" style={{ color: 'var(--brand-accent)' }} />
                  </div>
                  <p className="font-semibold" style={{ color: 'var(--brand-heading)' }}>{value.title}</p>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default About;

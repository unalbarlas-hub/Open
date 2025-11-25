import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Cpu, ShieldCheck, Network, BarChart3 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';

const Technologies = () => {
  const { t } = useTranslation();

  const technologies = [
    {
      icon: Cpu,
      title: t('tech.architecture.title'),
      text: t('tech.architecture.text')
    },
    {
      icon: ShieldCheck,
      title: t('tech.security.title'),
      text: t('tech.security.text')
    },
    {
      icon: Network,
      title: t('tech.integration.title'),
      text: t('tech.integration.text')
    },
    {
      icon: BarChart3,
      title: t('tech.reporting.title'),
      text: t('tech.reporting.text')
    }
  ];

  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <div className="min-h-screen py-12 sm:py-16 lg:py-24" style={{ backgroundColor: 'var(--brand-bg)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl font-bold mb-4" style={{ color: 'var(--brand-heading)' }}>
            {t('tech.title')}
          </h1>
          <p className="text-lg" style={{ color: 'var(--brand-body)' }}>
            {t('tech.subtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {technologies.map((tech, idx) => {
            const Icon = tech.icon;
            return (
              <motion.div
                key={idx}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeIn}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
              >
                <Card className="h-full hover:shadow-[var(--shadow-md)] hover:-translate-y-0.5 transition-[box-shadow,transform] duration-200">
                  <CardHeader>
                    <div className="w-14 h-14 rounded-lg bg-[color:var(--brand-primary)] bg-opacity-10 flex items-center justify-center mb-4">
                      <Icon className="w-7 h-7" style={{ color: 'var(--brand-primary)' }} />
                    </div>
                    <CardTitle className="text-xl" style={{ color: 'var(--brand-heading)' }}>
                      {tech.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-base" style={{ color: 'var(--brand-body)' }}>
                      {tech.text}
                    </CardDescription>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        {/* Additional Tech Stack Section */}
        <div className="mt-16">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl" style={{ color: 'var(--brand-heading)' }}>
                {t('nav.technologies')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
                {['React', 'FastAPI', 'MongoDB', 'Python', 'JavaScript', 'Docker', 'Kubernetes', 'PostgreSQL'].map((tech, idx) => (
                  <div key={idx} className="p-4 rounded-lg bg-gray-50">
                    <p className="font-medium" style={{ color: 'var(--brand-heading)' }}>{tech}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Technologies;

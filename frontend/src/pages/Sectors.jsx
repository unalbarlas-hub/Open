import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import axios from '../api/axios';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../components/ui/accordion';

const Sectors = () => {
  const { t, i18n } = useTranslation();
  const [sectors, setSectors] = useState([]);

  useEffect(() => {
    axios.get('/api/sectors').then(res => setSectors(res.data)).catch(console.error);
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
            {t('sectors.title')}
          </h1>
          <p className="text-lg" style={{ color: 'var(--brand-body)' }}>
            {t('sectors.subtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {sectors.map((sector, idx) => {
            const title = i18n.language === 'tr' ? sector.title_tr : sector.title_en;
            const description = i18n.language === 'tr' ? sector.description_tr : sector.description_en;
            const problems = i18n.language === 'tr' ? sector.problems_tr : sector.problems_en;
            const solutions = i18n.language === 'tr' ? sector.solutions_tr : sector.solutions_en;

            return (
              <motion.div
                key={sector.id}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeIn}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
              >
                <Card className="h-full">
                  <CardHeader>
                    <CardTitle className="text-xl" style={{ color: 'var(--brand-heading)' }}>
                      {title}
                    </CardTitle>
                    <CardDescription style={{ color: 'var(--brand-body)' }}>
                      {description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Accordion type="single" collapsible className="w-full">
                      <AccordionItem value="problems">
                        <AccordionTrigger className="text-sm font-medium">
                          {i18n.language === 'tr' ? 'Sorunlar' : 'Problems'}
                        </AccordionTrigger>
                        <AccordionContent>
                          <ul className="space-y-2">
                            {problems?.map((problem, idx) => (
                              <li key={idx} className="flex items-start gap-2 text-sm" style={{ color: 'var(--brand-body)' }}>
                                <span className="text-red-500">•</span>
                                {problem}
                              </li>
                            ))}
                          </ul>
                        </AccordionContent>
                      </AccordionItem>
                      <AccordionItem value="solutions">
                        <AccordionTrigger className="text-sm font-medium">
                          {i18n.language === 'tr' ? 'Atlas Çözümleri' : 'Atlas Solutions'}
                        </AccordionTrigger>
                        <AccordionContent>
                          <ul className="space-y-2">
                            {solutions?.map((solution, idx) => (
                              <li key={idx} className="flex items-start gap-2 text-sm" style={{ color: 'var(--brand-body)' }}>
                                <span className="text-green-500">✔</span>
                                {solution}
                              </li>
                            ))}
                          </ul>
                        </AccordionContent>
                      </AccordionItem>
                    </Accordion>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Sectors;

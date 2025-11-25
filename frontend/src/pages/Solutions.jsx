import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import axios from '../api/axios';
import { Bus, Smartphone, Navigation, Building, CreditCard, Code, Car } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';

const iconMap = {
  Bus, Smartphone, Navigation, Building, CreditCard, Code, Car
};

const Solutions = () => {
  const { t, i18n } = useTranslation();
  const [solutions, setSolutions] = useState([]);

  useEffect(() => {
    axios.get('/api/solutions').then(res => setSolutions(res.data)).catch(console.error);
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
            {t('solutions.title')}
          </h1>
          <p className="text-lg" style={{ color: 'var(--brand-body)' }}>
            {t('solutions.subtitle')}
          </p>
        </div>

        <div className="space-y-12">
          {solutions.map((solution, idx) => {
            const Icon = iconMap[solution.icon] || Code;
            const title = i18n.language === 'tr' ? solution.title_tr : solution.title_en;
            const description = i18n.language === 'tr' ? solution.description_tr : solution.description_en;
            const features = i18n.language === 'tr' ? solution.features_tr : solution.features_en;
            const benefits = i18n.language === 'tr' ? solution.benefits_tr : solution.benefits_en;

            return (
              <motion.div
                key={solution.id}
                id={solution.slug}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeIn}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
              >
                <Card className="overflow-hidden">
                  <CardHeader className="bg-white">
                    <div className="flex items-start gap-4">
                      <div className="w-14 h-14 rounded-lg bg-[color:var(--brand-primary)] bg-opacity-10 flex items-center justify-center flex-shrink-0">
                        <Icon className="w-7 h-7" style={{ color: 'var(--brand-primary)' }} />
                      </div>
                      <div>
                        <CardTitle className="text-2xl mb-2" style={{ color: 'var(--brand-heading)' }}>
                          {title}
                        </CardTitle>
                        <CardDescription className="text-base" style={{ color: 'var(--brand-body)' }}>
                          {description}
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <Tabs defaultValue="features" className="w-full">
                      <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="features">
                          {i18n.language === 'tr' ? 'Özellikler' : 'Features'}
                        </TabsTrigger>
                        <TabsTrigger value="benefits">
                          {i18n.language === 'tr' ? 'Kazanımlar' : 'Benefits'}
                        </TabsTrigger>
                      </TabsList>
                      <TabsContent value="features" className="mt-4">
                        <ul className="space-y-2">
                          {features?.map((feature, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <span className="w-1.5 h-1.5 rounded-full mt-2 flex-shrink-0" style={{ backgroundColor: 'var(--brand-accent)' }} />
                              <span className="text-sm" style={{ color: 'var(--brand-body)' }}>{feature}</span>
                            </li>
                          ))}
                        </ul>
                      </TabsContent>
                      <TabsContent value="benefits" className="mt-4">
                        <ul className="space-y-2">
                          {benefits?.map((benefit, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <span className="w-1.5 h-1.5 rounded-full mt-2 flex-shrink-0" style={{ backgroundColor: 'var(--brand-accent)' }} />
                              <span className="text-sm" style={{ color: 'var(--brand-body)' }}>{benefit}</span>
                            </li>
                          ))}
                        </ul>
                      </TabsContent>
                    </Tabs>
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

export default Solutions;

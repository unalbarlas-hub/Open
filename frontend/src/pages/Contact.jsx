import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import axios from '../api/axios';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Checkbox } from '../components/ui/checkbox';
import { Button } from '../components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { toast } from 'sonner';
import { Mail, MapPin, Phone } from 'lucide-react';

const Contact = () => {
  const { t } = useTranslation();
  const { register, handleSubmit, formState: { errors }, reset, setValue } = useForm();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [consent, setConsent] = useState(false);
  const [topic, setTopic] = useState('');

  const onSubmit = async (data) => {
    if (!consent) {
      toast.error(t('contactPage.form.consent'));
      return;
    }

    setIsSubmitting(true);
    try {
      await axios.post('/api/contact', {
        ...data,
        topic,
        consent
      });
      toast.success(t('contactPage.form.success'));
      reset();
      setConsent(false);
      setTopic('');
    } catch (error) {
      toast.error(t('contactPage.form.error'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen py-12 sm:py-16 lg:py-24" style={{ backgroundColor: 'var(--brand-bg)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl font-bold mb-4" style={{ color: 'var(--brand-heading)' }}>
            {t('contactPage.title')}
          </h1>
          <p className="text-lg" style={{ color: 'var(--brand-body)' }}>
            {t('contactPage.subtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Contact Form */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>{t('contactPage.form.submit')}</CardTitle>
                <CardDescription>{t('contactPage.subtitle')}</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" data-testid="contact-form">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="name">{t('contactPage.form.name')}</Label>
                      <Input
                        id="name"
                        {...register('name', { required: true })}
                        className={errors.name ? 'border-red-500' : ''}
                      />
                    </div>
                    <div>
                      <Label htmlFor="company">{t('contactPage.form.company')}</Label>
                      <Input id="company" {...register('company')} />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="email">{t('contactPage.form.email')}</Label>
                      <Input
                        id="email"
                        type="email"
                        {...register('email', { required: true })}
                        className={errors.email ? 'border-red-500' : ''}
                      />
                    </div>
                    <div>
                      <Label htmlFor="phone">{t('contactPage.form.phone')}</Label>
                      <Input id="phone" {...register('phone')} />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="topic">{t('contactPage.form.topic')}</Label>
                    <Select value={topic} onValueChange={setTopic}>
                      <SelectTrigger>
                        <SelectValue placeholder={t('contactPage.form.topic')} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="demo">{t('contactPage.form.topics.demo')}</SelectItem>
                        <SelectItem value="quote">{t('contactPage.form.topics.quote')}</SelectItem>
                        <SelectItem value="support">{t('contactPage.form.topics.support')}</SelectItem>
                        <SelectItem value="other">{t('contactPage.form.topics.other')}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="message">{t('contactPage.form.message')}</Label>
                    <Textarea
                      id="message"
                      rows={5}
                      {...register('message', { required: true })}
                      className={errors.message ? 'border-red-500' : ''}
                    />
                  </div>

                  <div className="flex items-start gap-2">
                    <Checkbox
                      id="consent"
                      checked={consent}
                      onCheckedChange={setConsent}
                    />
                    <Label htmlFor="consent" className="text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                      {t('contactPage.form.consent')}
                    </Label>
                  </div>

                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-[color:var(--brand-accent)] hover:brightness-110"
                    data-testid="contact-submit-button"
                  >
                    {isSubmitting ? t('common.loading') : t('contactPage.form.submit')}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Contact Info */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>{t('contactPage.info.title')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 mt-0.5" style={{ color: 'var(--brand-accent)' }} />
                  <div>
                    <p className="text-sm font-medium">{t('contactPage.info.phone')}</p>
                    <p className="text-sm" style={{ color: 'var(--brand-body)' }}>+90 (212) 658 00 32</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 mt-0.5" style={{ color: 'var(--brand-accent)' }} />
                  <div>
                    <p className="text-sm font-medium">{t('contactPage.info.email')}</p>
                    <p className="text-sm" style={{ color: 'var(--brand-body)' }}>iletisim@atlasyazilim.com.tr</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 mt-0.5" style={{ color: 'var(--brand-accent)' }} />
                  <div>
                    <p className="text-sm font-medium">{t('contactPage.info.address')}</p>
                    <p className="text-sm" style={{ color: 'var(--brand-body)' }}>{t('footer.address')}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Map Placeholder */}
            <Card>
              <CardContent className="p-0">
                <div className="w-full h-64 bg-gray-200 rounded-lg flex items-center justify-center">
                  <MapPin className="w-8 h-8 text-gray-400" />
                  <p className="ml-2 text-gray-500">Google Maps (Teknopark)</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import axios from '../../api/axios';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Button } from '../../components/ui/button';
import { toast } from 'sonner';
import { AtlasLogoFull } from '../../utils/logo';

const AdminLogin = () => {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      const response = await axios.post('/api/auth/login', data);
      localStorage.setItem('token', response.data.access_token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      toast.success('Giriş başarılı!');
      navigate('/admin/dashboard');
    } catch (error) {
      toast.error('Giriş başarısız. Lütfen bilgilerinizi kontrol edin.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--brand-bg)' }}>
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <AtlasLogoFull />
          </div>
          <CardTitle>Admin Girişi</CardTitle>
          <CardDescription>Atlas Yazılım Yönetim Paneli</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" data-testid="login-form">
            <div>
              <Label htmlFor="email">E-posta</Label>
              <Input
                id="email"
                type="email"
                data-testid="login-email-input"
                {...register('email', { required: true })}
                className={errors.email ? 'border-red-500' : ''}
              />
            </div>
            <div>
              <Label htmlFor="password">Şifre</Label>
              <Input
                id="password"
                type="password"
                data-testid="login-password-input"
                {...register('password', { required: true })}
                className={errors.password ? 'border-red-500' : ''}
              />
            </div>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-[color:var(--brand-accent)] hover:brightness-110"
              data-testid="login-form-submit-button"
            >
              {isSubmitting ? 'Giriş yapılıyor...' : 'Giriş Yap'}
            </Button>
          </form>
          <div className="mt-4 text-center text-sm text-gray-500">
            <p>Varsayılan: admin@atlasyazilim.com.tr / Atlas2025!</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminLogin;

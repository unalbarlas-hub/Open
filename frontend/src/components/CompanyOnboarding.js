import { useState } from 'react';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import { Building2, User, CreditCard, CheckCircle } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const STEPS = [
  { id: 1, title: 'Şirket Bilgileri', icon: Building2 },
  { id: 2, title: 'Yetkili Kişi', icon: User },
  { id: 3, title: 'Ödeme Bilgileri', icon: CreditCard },
  { id: 4, title: 'Tamamlandı', icon: CheckCircle },
];

export default function CompanyOnboarding({ company, onComplete }) {
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: company?.name || '',
    tax_number: '',
    tax_office: '',
    iban: '',
    authorized_person_name: '',
    authorized_person_phone: '',
    authorized_person_email: '',
    address: '',
    trade_registry_number: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
      return;
    }

    setLoading(true);
    try {
      await axios.post(`${API}/companies/${company.id}/complete-onboarding`, formData);
      toast.success('Şirket kaydı tamamlandı! 🎉');
      setCurrentStep(4);
      setTimeout(() => onComplete(), 2000);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const progress = (currentStep / STEPS.length) * 100;

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-background to-muted">
      <Card className="w-full max-w-2xl" data-testid="company-onboarding">
        <CardHeader>
          <CardTitle className="text-2xl">Abilet'e Hoş Geldiniz</CardTitle>
          <CardDescription>
            Şirketinizi ekosisteme dahil etmek için bilgilerinizi tamamlayın
          </CardDescription>
          <div className="mt-4">
            <Progress value={progress} className="h-2" data-testid="onboarding-progress" />
            <div className="flex justify-between mt-2">
              {STEPS.map((step) => {
                const Icon = step.icon;
                const isActive = currentStep === step.id;
                const isCompleted = currentStep > step.id;
                return (
                  <div
                    key={step.id}
                    className={`flex flex-col items-center ${
                      isActive ? 'text-primary' : isCompleted ? 'text-green-400' : 'text-muted-foreground'
                    }`}
                  >
                    <Icon className="w-5 h-5 mb-1" />
                    <span className="text-xs hidden sm:block">{step.title}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {currentStep === 1 && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="name">Şirket Adı *</Label>
                  <Input
                    id="name"
                    data-testid="company-name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Örnek: Yıldırım Turizm A.Ş."
                    required
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="tax_number">Vergi Numarası *</Label>
                    <Input
                      id="tax_number"
                      data-testid="tax-number"
                      value={formData.tax_number}
                      onChange={(e) => setFormData({ ...formData, tax_number: e.target.value })}
                      placeholder="1234567890"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="tax_office">Vergi Dairesi *</Label>
                    <Input
                      id="tax_office"
                      data-testid="tax-office"
                      value={formData.tax_office}
                      onChange={(e) => setFormData({ ...formData, tax_office: e.target.value })}
                      placeholder="Kadıköy"
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="trade_registry_number">Ticaret Sicil No (Opsiyonel)</Label>
                  <Input
                    id="trade_registry_number"
                    data-testid="trade-registry"
                    value={formData.trade_registry_number}
                    onChange={(e) => setFormData({ ...formData, trade_registry_number: e.target.value })}
                    placeholder="123456"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address">Adres *</Label>
                  <Textarea
                    id="address"
                    data-testid="company-address"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    placeholder="Tam adres..."
                    rows={3}
                    required
                  />
                </div>
              </>
            )}

            {currentStep === 2 && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="authorized_person_name">Yetkili Adı Soyadı *</Label>
                  <Input
                    id="authorized_person_name"
                    data-testid="authorized-name"
                    value={formData.authorized_person_name}
                    onChange={(e) => setFormData({ ...formData, authorized_person_name: e.target.value })}
                    placeholder="Ahmet Yılmaz"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="authorized_person_phone">Telefon *</Label>
                  <Input
                    id="authorized_person_phone"
                    data-testid="authorized-phone"
                    value={formData.authorized_person_phone}
                    onChange={(e) => setFormData({ ...formData, authorized_person_phone: e.target.value })}
                    placeholder="05XX XXX XX XX"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="authorized_person_email">E-posta *</Label>
                  <Input
                    id="authorized_person_email"
                    data-testid="authorized-email"
                    type="email"
                    value={formData.authorized_person_email}
                    onChange={(e) => setFormData({ ...formData, authorized_person_email: e.target.value })}
                    placeholder="yetkili@sirket.com"
                    required
                  />
                </div>
              </>
            )}

            {currentStep === 3 && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="iban">IBAN *</Label>
                  <Input
                    id="iban"
                    data-testid="company-iban"
                    value={formData.iban}
                    onChange={(e) => setFormData({ ...formData, iban: e.target.value })}
                    placeholder="TR00 0000 0000 0000 0000 0000 00"
                    required
                  />
                </div>
                <div className="bg-muted/50 p-4 rounded-lg space-y-2 text-sm">
                  <h4 className="font-semibold text-white">Abilet Şeffaf Komisyon Sistemi</h4>
                  <p className="text-muted-foreground">Her bilet satışında:</p>
                  <ul className="space-y-1 text-muted-foreground">
                    <li>• Platform komisyonu: %5 (Abilet)</li>
                    <li>• Biletçi/Acente komisyonu: %10</li>
                    <li>• Şirket net geliri: %85</li>
                  </ul>
                  <p className="text-xs text-muted-foreground mt-2">
                    Örnek: 100₺ bilet → Abilet 5₺, Biletçi 10₺, Şirketiniz 85₺
                  </p>
                </div>
              </>
            )}

            {currentStep === 4 && (
              <div className="text-center py-8" data-testid="onboarding-complete">
                <CheckCircle className="w-16 h-16 mx-auto text-green-400 mb-4" />
                <h3 className="text-2xl font-bold text-white mb-2">Tebrikler!</h3>
                <p className="text-muted-foreground">Şirketiniz Abilet ekosistemi başarıyla dahil edildi.</p>
                <p className="text-sm text-muted-foreground mt-2">Dashboard'a yönlendiriliyorsunuz...</p>
              </div>
            )}

            {currentStep < 4 && (
              <div className="flex gap-2 pt-4">
                {currentStep > 1 && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setCurrentStep(currentStep - 1)}
                    data-testid="onboarding-back"
                  >
                    Geri
                  </Button>
                )}
                <Button
                  type="submit"
                  className="flex-1"
                  disabled={loading}
                  data-testid="onboarding-next"
                >
                  {loading ? 'Kaydediliyor...' : currentStep === 3 ? 'Tamamla' : 'Devam'}
                </Button>
              </div>
            )}
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

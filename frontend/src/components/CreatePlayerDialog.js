import { useState } from 'react';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function CreatePlayerDialog({ open, onOpenChange, onSuccess }) {
  const [formData, setFormData] = useState({
    company_name: '',
    role: 'owner',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await axios.post(`${API}/players`, formData);
      toast.success('Oyuncu profili oluşturuldu!');
      onSuccess();
      onOpenChange(false);
      setFormData({ company_name: '', role: 'owner' });
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent data-testid="create-player-dialog" className="sm:max-w-[425px]" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle>Yeni Oyuncu Profili</DialogTitle>
          <DialogDescription>
            Şirket adınızı ve rolünüzü seçin
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4" data-testid="create-player-form">
          <div className="space-y-2">
            <Label htmlFor="company_name">Şirket Adı</Label>
            <Input
              id="company_name"
              data-testid="company-name-input"
              value={formData.company_name}
              onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
              placeholder="Örnek: Yıldırım Turizm"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="role">Rol</Label>
            <select
              id="role"
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              data-testid="role-select"
              required
            >
              <option value="owner">Şirket Sahibi</option>
              <option value="accountant">Muhasebeci</option>
              <option value="ticketer">Biletçi</option>
              <option value="driver">Şoför</option>
            </select>
          </div>
          <Button type="submit" className="w-full" disabled={loading} data-testid="create-player-submit">
            {loading ? 'Oluşturuluyor...' : 'Profil Oluştur'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
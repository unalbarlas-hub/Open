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
            <Select
              value={formData.role}
              onValueChange={(value) => setFormData({ ...formData, role: value })}
              data-testid="role-select"
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="owner" data-testid="role-owner">Şirket Sahibi</SelectItem>
                <SelectItem value="accountant" data-testid="role-accountant">Muhasebeci</SelectItem>
                <SelectItem value="ticketer" data-testid="role-ticketer">Biletiçi</SelectItem>
                <SelectItem value="driver" data-testid="role-driver">Şoför</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button type="submit" className="w-full" disabled={loading} data-testid="create-player-submit">
            {loading ? 'Oluşturuluyor...' : 'Profil Oluştur'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
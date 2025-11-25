import { useState, useEffect } from 'react';
import axios from 'axios';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { Bus, Plus, Loader2 } from 'lucide-react';
import Layout from '@/components/Layout';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function BusFleet({ user, onLogout }) {
  const [currentPlayer, setCurrentPlayer] = useState(null);
  const [company, setCompany] = useState(null);
  const [buses, setBuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [isPurchase, setIsPurchase] = useState(true); // true = satın al, false = mevcut ekle
  const [formData, setFormData] = useState({
    plate_number: '',
    capacity: 45,
    purchase_price: 500000,
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const savedPlayer = localStorage.getItem('currentPlayer');
      if (!savedPlayer) {
        toast.error('Oyuncu seçin');
        return;
      }

      const player = JSON.parse(savedPlayer);
      setCurrentPlayer(player);

      if (player.role !== 'owner') {
        toast.info('Sadece şirket sahipleri otobüs satın alabilir');
        setLoading(false);
        return;
      }

      const companiesResponse = await axios.get(`${API}/companies/my`);
      const myCompany = companiesResponse.data.find(
        (c) => c.owner_player_id === player.id
      );

      if (myCompany) {
        setCompany(myCompany);
        const busesResponse = await axios.get(`${API}/buses/company/${myCompany.id}`);
        setBuses(busesResponse.data);
      }
    } catch (error) {
      toast.error('Veriler yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  const handleAddBus = async (e) => {
    e.preventDefault();

    if (!company) {
      toast.error('Şirket bulunamadı');
      return;
    }

    try {
      await axios.post(`${API}/buses?company_id=${company.id}&is_purchase=${isPurchase}`, formData);
      toast.success(isPurchase ? 'Otobüs satın alındı!' : 'Otobüs sisteme eklendi!');
      setDialogOpen(false);
      setFormData({ plate_number: '', capacity: 45, purchase_price: 500000 });
      setIsPurchase(true);
      loadData();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Hata oluştu');
    }
  };

  if (loading) {
    return (
      <Layout user={user} onLogout={onLogout}>
        <div className="flex items-center justify-center min-h-screen">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  if (!company) {
    return (
      <Layout user={user} onLogout={onLogout}>
        <div className="p-8 text-center">
          <p className="text-muted-foreground">Şirket bulunamadı veya yetkiniz yok.</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout user={user} onLogout={onLogout} currentPlayer={currentPlayer}>
      <div className="p-4 sm:p-6 lg:p-8 space-y-6" data-testid="bus-fleet-page">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-white" data-testid="page-title">
              Otobüs Filosu
            </h1>
            <p className="text-muted-foreground mt-1">Filonuzu yönetin</p>
          </div>

          <div className="flex gap-2">
            <Button 
              data-testid="purchase-bus-btn"
              onClick={() => {
                setIsPurchase(true);
                setDialogOpen(true);
              }}
            >
              <Plus className="w-4 h-4 mr-2" />
              Yeni Otobüs Al
            </Button>
            <Button 
              variant="outline"
              data-testid="add-existing-bus-btn"
              onClick={() => {
                setIsPurchase(false);
                setDialogOpen(true);
              }}
            >
              <Plus className="w-4 h-4 mr-2" />
              Mevcut Otobüs Ekle
            </Button>
          </div>

          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogContent data-testid="add-bus-dialog">
              <DialogHeader>
                <DialogTitle>
                  {isPurchase ? 'Yeni Otobüs Satın Al' : 'Mevcut Otobüs Ekle'}
                </DialogTitle>
                <DialogDescription>
                  {isPurchase 
                    ? `Şirket bakiyeniz: ${company.balance.toLocaleString('tr-TR')} ₺`
                    : 'Mevcut otobüsünüzü sisteme kaydedin (para kesilmez)'
                  }
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAddBus} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="plate_number">Plaka</Label>
                  <Input
                    id="plate_number"
                    data-testid="plate-number-input"
                    value={formData.plate_number}
                    onChange={(e) =>
                      setFormData({ ...formData, plate_number: e.target.value })
                    }
                    placeholder="34 ABC 123"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="capacity">Kapasite (Koltuk Sayısı)</Label>
                  <Input
                    id="capacity"
                    data-testid="capacity-input"
                    type="number"
                    min="20"
                    max="78"
                    value={formData.capacity}
                    onChange={(e) =>
                      setFormData({ ...formData, capacity: parseInt(e.target.value) })
                    }
                    required
                  />
                  <p className="text-xs text-muted-foreground">Çift katlı otobüsler için max 78 koltuk</p>
                </div>
                {isPurchase && (
                  <div className="space-y-2">
                    <Label htmlFor="purchase_price">Fiyat (₺)</Label>
                    <Input
                      id="purchase_price"
                      data-testid="purchase-price-input"
                      type="number"
                      min="100000"
                      step="10000"
                      value={formData.purchase_price}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          purchase_price: parseFloat(e.target.value),
                        })
                      }
                      required
                    />
                  </div>
                )}
                {!isPurchase && (
                  <div className="bg-green-500/10 border border-green-500/30 p-3 rounded-lg">
                    <p className="text-sm text-green-400">
                      ℹ️ Mevcut otobüsünüzü ekliyorsunuz. Bakiyenizden para kesilmeyecek.
                    </p>
                  </div>
                )}
                <Button type="submit" className="w-full" data-testid="confirm-add-bus-btn">
                  {isPurchase ? 'Satın Al' : 'Sisteme Ekle'}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Bus List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {buses.length === 0 ? (
            <Card className="col-span-full" data-testid="no-buses-message">
              <CardContent className="p-8 text-center">
                <Bus className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">Henüz otobüsünüz yok</p>
              </CardContent>
            </Card>
          ) : (
            buses.map((bus) => (
              <Card key={bus.id} className="stat-card" data-testid={`bus-card-${bus.id}`}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Bus className="w-5 h-5 text-primary" />
                    {bus.plate_number}
                  </CardTitle>
                  <CardDescription>Kapasite: {bus.capacity} koltuk</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Durum:</span>
                      <span className="text-green-400" data-testid={`bus-condition-${bus.id}`}>
                        %{bus.condition}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Alış Fiyatı:</span>
                      <span data-testid={`bus-purchase-price-${bus.id}`}>
                        {bus.purchase_price.toLocaleString('tr-TR')} ₺
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Güncel Değer:</span>
                      <span data-testid={`bus-current-value-${bus.id}`}>
                        {bus.current_value.toLocaleString('tr-TR')} ₺
                      </span>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full mt-3"
                    onClick={() => window.location.href = `/routes?bus_id=${bus.id}`}
                    data-testid={`view-bus-routes-${bus.id}`}
                  >
                    Rotalarını Görüntüle
                  </Button>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </Layout>
  );
}
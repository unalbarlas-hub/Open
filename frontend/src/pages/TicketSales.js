import { useState, useEffect } from 'react';
import axios from 'axios';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Ticket, Loader2, CheckCircle } from 'lucide-react';
import Layout from '@/components/Layout';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function TicketSales({ user, onLogout }) {
  const [currentPlayer, setCurrentPlayer] = useState(null);
  const [company, setCompany] = useState(null);
  const [routes, setRoutes] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    route_id: '',
    passenger_name: '',
    passenger_id_number: '',
    passenger_email: '',
    passenger_phone: '',
    passenger_nationality: 'Türkiye Cumhuriyeti Vatandaşı',
    seat_number: 1,
    price: 0,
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

      // Get company
      const companiesResponse = await axios.get(`${API}/companies/my`);
      let myCompany = null;

      if (player.role === 'owner') {
        myCompany = companiesResponse.data.find((c) => c.owner_player_id === player.id);
      } else {
        // For other roles, just pick first company (in real app, link players to companies)
        myCompany = companiesResponse.data[0];
      }

      if (myCompany) {
        setCompany(myCompany);
        const routesResponse = await axios.get(`${API}/routes/active/${myCompany.id}`);
        setRoutes(routesResponse.data);

        // Load player's tickets
        const ticketsResponse = await axios.get(`${API}/tickets/player/${player.id}`);
        setTickets(ticketsResponse.data);
      }
    } catch (error) {
      toast.error('Veriler yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  const handleSellTicket = async (e) => {
    e.preventDefault();

    if (!currentPlayer) {
      toast.error('Oyuncu seçin');
      return;
    }

    try {
      await axios.post(`${API}/tickets/sell?player_id=${currentPlayer.id}`, formData);
      toast.success('Bilet satıldı! 🎉');
      setFormData({
        route_id: '',
        passenger_name: '',
        passenger_id_number: '',
        passenger_email: '',
        passenger_phone: '',
        passenger_nationality: 'Türkiye Cumhuriyeti Vatandaşı',
        seat_number: 1,
        price: 0,
      });
      loadData();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Hata oluştu');
    }
  };

  const handleRouteChange = (routeId) => {
    const route = routes.find((r) => r.id === routeId);
    if (route) {
      setFormData({
        ...formData,
        route_id: routeId,
        price: route.base_price,
      });
    }
  };

  const calculateNet = () => {
    const platformCommission = formData.price * 0.05; // %5 Abilet
    const agentCommission = formData.price * 0.10; // %10 Biletçi
    const totalDeductions = platformCommission + agentCommission;
    return formData.price - totalDeductions; // %85 Şirket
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

  return (
    <Layout user={user} onLogout={onLogout} currentPlayer={currentPlayer}>
      <div className="p-4 sm:p-6 lg:p-8 space-y-6" data-testid="ticket-sales-page">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold text-white" data-testid="page-title">
            Bilet Satışı
          </h1>
          <p className="text-muted-foreground mt-1">Yolculara bilet satın ve komisyon kazanın</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Sell Ticket Form */}
          <Card data-testid="sell-ticket-card">
            <CardHeader>
              <CardTitle>Yeni Bilet Satışı</CardTitle>
              <CardDescription>
                Rota seçin ve yolcu bilgilerini girin
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSellTicket} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="route">Rota</Label>
                  <Select
                    value={formData.route_id}
                    onValueChange={handleRouteChange}
                    data-testid="route-select"
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Rota seçin" />
                    </SelectTrigger>
                    <SelectContent>
                      {routes.map((route) => (
                        <SelectItem key={route.id} value={route.id} data-testid={`route-option-${route.id}`}>
                          {route.from_city} - {route.to_city} ({route.base_price} ₺)
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="passenger_name">Yolcu Adı Soyadı</Label>
                  <Input
                    id="passenger_name"
                    data-testid="passenger-name-input"
                    value={formData.passenger_name}
                    onChange={(e) =>
                      setFormData({ ...formData, passenger_name: e.target.value })
                    }
                    placeholder="Ahmet Yılmaz"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="passenger_nationality">Uyruk (Opsiyonel)</Label>
                  <Select
                    value={formData.passenger_nationality}
                    onValueChange={(value) =>
                      setFormData({ ...formData, passenger_nationality: value })
                    }
                    data-testid="passenger-nationality-select"
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Türkiye Cumhuriyeti Vatandaşı">Türkiye Cumhuriyeti Vatandaşı</SelectItem>
                      <SelectItem value="Almanya">Almanya</SelectItem>
                      <SelectItem value="Amerika Birleşik Devletleri">Amerika Birleşik Devletleri</SelectItem>
                      <SelectItem value="İngiltere">İngiltere</SelectItem>
                      <SelectItem value="Fransa">Fransa</SelectItem>
                      <SelectItem value="Diğer">Diğer</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="passenger_id_number">TC Kimlik No</Label>
                  <Input
                    id="passenger_id_number"
                    data-testid="passenger-id-input"
                    value={formData.passenger_id_number}
                    onChange={(e) =>
                      setFormData({ ...formData, passenger_id_number: e.target.value })
                    }
                    placeholder="12345678901"
                    maxLength="11"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="passenger_email">E-posta</Label>
                  <Input
                    id="passenger_email"
                    data-testid="passenger-email-input"
                    type="email"
                    value={formData.passenger_email}
                    onChange={(e) =>
                      setFormData({ ...formData, passenger_email: e.target.value })
                    }
                    placeholder="yolcu@email.com"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="passenger_phone">Telefon</Label>
                  <Input
                    id="passenger_phone"
                    data-testid="passenger-phone-input"
                    type="tel"
                    value={formData.passenger_phone}
                    onChange={(e) =>
                      setFormData({ ...formData, passenger_phone: e.target.value })
                    }
                    placeholder="05XX XXX XX XX"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="seat_number">Koltuk No</Label>
                    <Input
                      id="seat_number"
                      data-testid="seat-number-input"
                      type="number"
                      min="1"
                      max="60"
                      value={formData.seat_number}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          seat_number: parseInt(e.target.value),
                        })
                      }
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="price">Fiyat (₺)</Label>
                    <Input
                      id="price"
                      data-testid="price-input"
                      type="number"
                      min="10"
                      step="10"
                      value={formData.price}
                      onChange={(e) =>
                        setFormData({ ...formData, price: parseFloat(e.target.value) })
                      }
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="commission_percent">Komisyon (%)</Label>
                    <Input
                      id="commission_percent"
                      data-testid="commission-percent-input"
                      type="number"
                      min="0"
                      max="50"
                      step="0.5"
                      value={formData.commission_percent}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          commission_percent: parseFloat(e.target.value),
                        })
                      }
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="commission_fixed">Sabit Kesinti (₺)</Label>
                    <Input
                      id="commission_fixed"
                      data-testid="commission-fixed-input"
                      type="number"
                      min="0"
                      step="0.5"
                      value={formData.commission_fixed}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          commission_fixed: parseFloat(e.target.value),
                        })
                      }
                      required
                    />
                  </div>
                </div>

                {/* Calculation Preview */}
                <div className="bg-muted/50 p-4 rounded-lg space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Bilet Fiyatı:</span>
                    <span className="font-semibold" data-testid="preview-price">
                      {formData.price.toLocaleString('tr-TR')} ₺
                    </span>
                  </div>
                  <div className="flex justify-between text-red-400">
                    <span>Toplam Kesinti:</span>
                    <span data-testid="preview-deductions">
                      -{((formData.price * formData.commission_percent) / 100 + formData.commission_fixed).toFixed(2)} ₺
                    </span>
                  </div>
                  <div className="flex justify-between text-green-400 font-bold pt-2 border-t border-border">
                    <span>Net Gelir:</span>
                    <span data-testid="preview-net">{calculateNet().toFixed(2)} ₺</span>
                  </div>
                </div>

                <Button
                  type="submit"
                  className="w-full"
                  disabled={!formData.route_id || !formData.passenger_name}
                  data-testid="sell-ticket-btn"
                >
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Bilet Sat
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Recent Tickets */}
          <Card data-testid="recent-tickets-card">
            <CardHeader>
              <CardTitle>Son Satışlar</CardTitle>
              <CardDescription>Sattığınız son biletler</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 max-h-[500px] overflow-y-auto">
                {tickets.length === 0 ? (
                  <div className="text-center py-8" data-testid="no-tickets-message">
                    <Ticket className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                    <p className="text-muted-foreground">Henüz bilet satışı yok</p>
                  </div>
                ) : (
                  tickets.slice(0, 10).map((ticket) => (
                    <div
                      key={ticket.id}
                      className="bg-muted/30 p-3 rounded-lg border border-border"
                      data-testid={`ticket-${ticket.id}`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="font-semibold text-white" data-testid={`ticket-passenger-${ticket.id}`}>
                            {ticket.passenger_name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Koltuk: {ticket.seat_number}
                          </p>
                        </div>
                        <span className="text-green-400 font-bold" data-testid={`ticket-net-${ticket.id}`}>
                          +{ticket.net_revenue.toFixed(2)} ₺
                        </span>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Fiyat: {ticket.price} ₺ | Kesinti: {ticket.total_deductions.toFixed(2)} ₺
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
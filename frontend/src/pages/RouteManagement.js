import { useState, useEffect } from 'react';
import axios from 'axios';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Map, Plus, Loader2, Sparkles } from 'lucide-react';
import Layout from '@/components/Layout';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function RouteManagement({ user, onLogout }) {
  const [currentPlayer, setCurrentPlayer] = useState(null);
  const [company, setCompany] = useState(null);
  const [routes, setRoutes] = useState([]);
  const [buses, setBuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [aiSuggestionsOpen, setAiSuggestionsOpen] = useState(false);
  const [routeSuggestions, setRouteSuggestions] = useState(null);
  const [pricingSuggestion, setPricingSuggestion] = useState(null);
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [editingRoute, setEditingRoute] = useState(null);
  const [formData, setFormData] = useState({
    from_city: '',
    to_city: '',
    distance: 100,
    base_price: 100,
    bus_id: '',
  });
  const [editFormData, setEditFormData] = useState({
    from_city: '',
    to_city: '',
    distance: 0,
    base_price: 0,
    bus_id: '',
    is_active: true,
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
        toast.info('Sadece şirket sahipleri rota ekleyebilir');
        setLoading(false);
        return;
      }

      const companiesResponse = await axios.get(`${API}/companies/my`);
      const myCompany = companiesResponse.data.find(
        (c) => c.owner_player_id === player.id
      );

      if (myCompany) {
        setCompany(myCompany);
        const routesResponse = await axios.get(`${API}/routes/company/${myCompany.id}`);
        setRoutes(routesResponse.data);
        
        // Get buses
        const busesResponse = await axios.get(`${API}/buses/company/${myCompany.id}`);
        setBuses(busesResponse.data);
      }
    } catch (error) {
      toast.error('Veriler yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  const handleAddRoute = async (e) => {
    e.preventDefault();

    if (!company) {
      toast.error('Şirket bulunamadı');
      return;
    }

    try {
      // bus_id boşsa veya "none" ise null gönder
      const routeData = {
        from_city: formData.from_city,
        to_city: formData.to_city,
        distance: formData.distance,
        base_price: formData.base_price,
        bus_id: (formData.bus_id && formData.bus_id !== 'none') ? formData.bus_id : null
      };
      
      await axios.post(`${API}/routes?company_id=${company.id}`, routeData);
      toast.success('Rota eklendi!');
      setDialogOpen(false);
      setFormData({ from_city: '', to_city: '', distance: 100, base_price: 100, bus_id: '' });
      loadData();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Hata oluştu');
    }
  };

  const getAIRouteSuggestions = async () => {
    if (!company) return;
    
    try {
      const response = await axios.post(`${API}/ai/route-suggestions?company_id=${company.id}`);
      setRouteSuggestions(response.data.suggestions);
      setAiSuggestionsOpen(true);
      toast.success('AI rota önerileri alındı!');
    } catch (error) {
      toast.error('AI önerileri alınamadı');
    }
  };

  const handleEditRoute = (route) => {
    setEditingRoute(route);
    setEditFormData({
      from_city: route.from_city,
      to_city: route.to_city,
      distance: route.distance,
      base_price: route.base_price,
      bus_id: route.bus_id || '',
      is_active: route.is_active,
    });
    setEditDialogOpen(true);
  };

  const handleUpdateRoute = async (e) => {
    e.preventDefault();
    
    if (!editingRoute) return;

    try {
      await axios.put(`${API}/routes/${editingRoute.id}`, editFormData);
      toast.success('Rota güncellendi!');
      setEditDialogOpen(false);
      setEditingRoute(null);
      loadData();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Güncelleme başarısız');
    }
  };

  const getAIPricing = async (routeId) => {
    try {
      const response = await axios.post(`${API}/ai/pricing-suggestion`, {
        route_id: routeId,
        current_demand: 'medium',
      });
      setPricingSuggestion(response.data.suggestion);
      setSelectedRoute(routeId);
      toast.success('AI fiyat önerisi alındı!');
    } catch (error) {
      toast.error('AI önerisi alınamadı');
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
      <div className="p-4 sm:p-6 lg:p-8 space-y-6" data-testid="route-management-page">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-white" data-testid="page-title">
              Rota Yönetimi
            </h1>
            <p className="text-muted-foreground mt-1">Rotalarınızı yönetin</p>
          </div>

          <div className="flex gap-2">
            <Button 
              variant="outline"
              onClick={getAIRouteSuggestions}
              data-testid="ai-route-suggestions-btn"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              AI Rota Önerileri
            </Button>
            
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button data-testid="add-route-btn">
                  <Plus className="w-4 h-4 mr-2" />
                  Rota Ekle
                </Button>
              </DialogTrigger>
              <DialogContent data-testid="add-route-dialog">
              <DialogHeader>
                <DialogTitle>Yeni Rota Ekle</DialogTitle>
                <DialogDescription>
                  Yeni bir rota tanımlayın
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAddRoute} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="from_city">Nereden</Label>
                  <Input
                    id="from_city"
                    data-testid="from-city-input"
                    value={formData.from_city}
                    onChange={(e) =>
                      setFormData({ ...formData, from_city: e.target.value })
                    }
                    placeholder="İstanbul"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="to_city">Nereye</Label>
                  <Input
                    id="to_city"
                    data-testid="to-city-input"
                    value={formData.to_city}
                    onChange={(e) =>
                      setFormData({ ...formData, to_city: e.target.value })
                    }
                    placeholder="Ankara"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="distance">Mesafe (km)</Label>
                  <Input
                    id="distance"
                    data-testid="distance-input"
                    type="number"
                    min="1"
                    value={formData.distance}
                    onChange={(e) =>
                      setFormData({ ...formData, distance: parseFloat(e.target.value) })
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="base_price">Taban Fiyat (₺)</Label>
                  <Input
                    id="base_price"
                    data-testid="base-price-input"
                    type="number"
                    min="10"
                    step="10"
                    value={formData.base_price}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        base_price: parseFloat(e.target.value),
                      })
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bus_id">Otobüs (Opsiyonel)</Label>
                  <Select
                    value={formData.bus_id}
                    onValueChange={(value) => setFormData({ ...formData, bus_id: value })}
                    data-testid="bus-select"
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Otobüs seçin" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Atanmamış</SelectItem>
                      {buses && buses.length > 0 ? buses.map((bus) => (
                        <SelectItem key={bus.id} value={bus.id} data-testid={`bus-option-${bus.id}`}>
                          {bus.plate_number} ({bus.capacity} koltuk)
                        </SelectItem>
                      )) : (
                        <SelectItem value="no-buses" disabled>Henüz otobüs eklenmemiş</SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                </div>
                <Button type="submit" className="w-full" data-testid="confirm-add-route-btn">
                  Ekle
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
        </div>

        {/* Route List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {routes.length === 0 ? (
            <Card className="col-span-full" data-testid="no-routes-message">
              <CardContent className="p-8 text-center">
                <Map className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">Henüz rota eklenmemiş</p>
              </CardContent>
            </Card>
          ) : (
            routes.map((route) => (
              <Card key={route.id} className="stat-card" data-testid={`route-card-${route.id}`}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Map className="w-5 h-5 text-primary" />
                    {route.from_city} - {route.to_city}
                  </CardTitle>
                  <CardDescription>{route.distance} km</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Taban Fiyat:</span>
                      <span data-testid={`route-price-${route.id}`}>
                        {route.base_price.toLocaleString('tr-TR')} ₺
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Durum:</span>
                      <span
                        className={route.is_active ? 'text-green-400' : 'text-red-400'}
                        data-testid={`route-status-${route.id}`}
                      >
                        {route.is_active ? 'Aktif' : 'Pasif'}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEditRoute(route)}
                      data-testid={`edit-route-btn-${route.id}`}
                    >
                      Düzenle
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => getAIPricing(route.id)}
                      data-testid={`ai-pricing-btn-${route.id}`}
                    >
                      <Sparkles className="w-4 h-4 mr-2" />
                      AI Öneri
                    </Button>
                  </div>

                  {selectedRoute === route.id && pricingSuggestion && (
                    <div
                      className="bg-muted/50 p-3 rounded-lg border border-primary/50 text-sm"
                      data-testid={`ai-suggestion-${route.id}`}
                    >
                      {pricingSuggestion}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {/* AI Route Suggestions Dialog */}
        <Dialog open={aiSuggestionsOpen} onOpenChange={setAiSuggestionsOpen}>
          <DialogContent className="max-w-2xl" data-testid="ai-route-suggestions-dialog">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary" />
                AI Rota Önerileri
              </DialogTitle>
              <DialogDescription>
                Şirketiniz için karlı rota önerileri
              </DialogDescription>
            </DialogHeader>
            {routeSuggestions && (
              <div className="bg-muted/50 p-4 rounded-lg border border-border max-h-[400px] overflow-y-auto" data-testid="ai-route-suggestions-content">
                <pre className="text-sm whitespace-pre-wrap font-sans">{routeSuggestions}</pre>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Edit Route Dialog */}
        <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
          <DialogContent data-testid="edit-route-dialog">
            <DialogHeader>
              <DialogTitle>Rotayı Düzenle</DialogTitle>
              <DialogDescription>
                Rota bilgilerini güncelleyin
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleUpdateRoute} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="edit_from_city">Nereden</Label>
                <Input
                  id="edit_from_city"
                  data-testid="edit-from-city-input"
                  value={editFormData.from_city}
                  onChange={(e) =>
                    setEditFormData({ ...editFormData, from_city: e.target.value })
                  }
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit_to_city">Nereye</Label>
                <Input
                  id="edit_to_city"
                  data-testid="edit-to-city-input"
                  value={editFormData.to_city}
                  onChange={(e) =>
                    setEditFormData({ ...editFormData, to_city: e.target.value })
                  }
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit_distance">Mesafe (km)</Label>
                <Input
                  id="edit_distance"
                  data-testid="edit-distance-input"
                  type="number"
                  min="1"
                  value={editFormData.distance}
                  onChange={(e) =>
                    setEditFormData({ ...editFormData, distance: parseFloat(e.target.value) })
                  }
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit_base_price">Taban Fiyat (₺)</Label>
                <Input
                  id="edit_base_price"
                  data-testid="edit-base-price-input"
                  type="number"
                  min="10"
                  step="10"
                  value={editFormData.base_price}
                  onChange={(e) =>
                    setEditFormData({
                      ...editFormData,
                      base_price: parseFloat(e.target.value),
                    })
                  }
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit_bus_id">Otobüs</Label>
                <Select
                  value={editFormData.bus_id || 'none'}
                  onValueChange={(value) => setEditFormData({ ...editFormData, bus_id: value === 'none' ? null : value })}
                  data-testid="edit-bus-select"
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Otobüs seçin" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Atanmamış</SelectItem>
                    {buses.map((bus) => (
                      <SelectItem key={bus.id} value={bus.id}>
                        {bus.plate_number} ({bus.capacity} koltuk)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="edit_is_active"
                  checked={editFormData.is_active}
                  onChange={(e) => setEditFormData({ ...editFormData, is_active: e.target.checked })}
                  className="rounded"
                  data-testid="edit-is-active-checkbox"
                />
                <Label htmlFor="edit_is_active">Rota Aktif</Label>
              </div>
              <Button type="submit" className="w-full" data-testid="update-route-btn">
                Güncelle
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
}